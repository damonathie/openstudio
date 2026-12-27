"use client"

import { firstFrame, labelOf, needsAi, outputRatio, readClip, totalOf, type Clip, type Edit } from "./clip"
import { createCreationStore, type Creation } from "./creation-store"
import { EDIT_TOOLS, type EditTool } from "./edit-tools"
import { notify } from "./notice"
import { closeRequest, requestIdFor } from "./request-id"
import {
  DEFAULT_MODEL,
  seedanceModel,
  withCurrentModel,
  type VideoJob,
  type VideoPost,
  type VideoRequest,
} from "./seedance"
import { GRADIENTS, presetById } from "./studio"

// État de la création de vidéo. Le fonctionnement commun est dans creation-store.ts.

export type VideoSettings = {
  prompt: string
  presetId: string
  model: string
  duration: number
  ratio: string
  resolution: string
  enhance: boolean
  sound: boolean
  start: string
  end: string
}

// Le formulaire réunit la création (VideoSettings) et la modification d’une vidéo importée.
export type VideoForm = VideoSettings & {
  clip: Clip | null
  // Le choix fait pour chaque outil, par identifiant.
  options: Record<string, string>
  framing: number
}

export type Video = VideoSettings &
  Creation & {
    author?: string
    // Décor propre à la vidéo d’exemple ; les autres utilisent leur image de début ou celui de leur effet.
    scene?: string
    // Présent si la vidéo vient de « Modifier ».
    edit?: Edit
    // Tâche de fond en cours (waiting : pas encore démarrée), puis le fichier obtenu et sa vignette.
    job?: VideoJob
    waiting?: boolean
    // Suivi en pause, avec son explication : la vidéo appartient à un autre compte.
    paused?: string
    clip?: Clip
    poster?: string
  }

const EXAMPLE: Video = {
  id: "sailboat",
  author: "mayaokafor",
  scene: GRADIENTS.sunset,
  prompt:
    "Un voilier solitaire dérive dans une baie calme au coucher du soleil, le ciel passe de l’abricot à l’indigo. Lent recul aérien, brume légère à l’horizon.",
  presetId: "general",
  model: "Drift 1.5",
  duration: 7,
  ratio: "16:9",
  resolution: "720p",
  enhance: false,
  sound: true,
  start: "",
  end: "",
  createdAt: Date.UTC(2026, 10, 26, 12),
  readyAt: 0,
  favorite: false,
}

const store = createCreationStore<VideoForm, Video>({
  name: "openstudio-video",
  emptyForm: {
    prompt: "",
    presetId: "general",
    model: DEFAULT_MODEL,
    duration: 5,
    ratio: "16:9",
    resolution: "720p",
    enhance: true,
    sound: true,
    start: "",
    end: "",
    clip: null,
    options: {},
    framing: 50,
  },
  examples: [EXAMPLE],
  generationMs: 12_000,
  readyNotice: (count) => (count > 1 ? "Tes vidéos sont prêtes" : "Ta vidéo est prête"),
  onLoad: () => resumePaused(),
  repair: withCurrentModel,
  filesOf: ({ clip }, items) =>
    [clip, ...items.map((item) => item.edit?.clip ?? item.clip)].flatMap((file) => file?.id ?? []),
})

export const useVideoStore = store.useStore
export const { updateForm, toggleFavorite, remove: removeVideo, getFile: getClipFile } = store

const settingsOf = ({
  prompt,
  presetId,
  model,
  duration,
  ratio,
  resolution,
  enhance,
  sound,
  start,
  end,
}: VideoSettings): VideoSettings => ({
  prompt,
  presetId,
  model,
  duration,
  ratio,
  resolution,
  enhance,
  sound,
  start,
  end,
})

// Lance une génération. Si elle n’a pas pu partir, la raison est affichée.
export async function generate(): Promise<"started" | "refused" | "signed-out"> {
  const form = settingsOf(store.getForm())
  const prompt = form.prompt.trim()
  if (!prompt && !form.start) {
    store.setError("Décris ta vidéo ou ajoute une image de début.")
    return "refused"
  }
  if (!seedanceModel(form.model)) {
    store.add([{ ...form, prompt }])
    return "started"
  }
  const effect = presetById(form.presetId)
  const request: VideoRequest = {
    model: form.model,
    prompt:
      effect.id === "general" ? prompt : `${prompt}\nEffet visuel et mouvement de caméra : ${effect.name}.`,
    ratio: form.ratio,
    resolution: form.resolution,
    duration: form.duration,
    sound: form.sound,
    start: form.start,
    end: form.end,
  }
  const requestId = await requestIdFor(request)
  const answer = await ask("/api/video", { ...request, requestId } satisfies VideoPost)
  // Sans réponse claire, le numéro est gardé : la vidéo est peut-être déjà lancée.
  if (!("error" in answer) || (answer.status >= 400 && answer.status < 500)) closeRequest()
  if ("error" in answer) {
    store.setError(answer.error)
    return answer.status === 401 ? "signed-out" : "refused"
  }
  const job = (await answer.response.json()) as VideoJob
  const known = store.getItems().some((video) => video.job?.run === job.run)
  if (!known) store.add([{ ...form, prompt, job }], Infinity)
  watchSeedance()
  return "started"
}

type Answer = { response: Response } | { error: string; status: number }

async function ask(url: string, body: unknown): Promise<Answer> {
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    })
    if (response.ok) return { response }
    const { error } = (await response.json().catch(() => ({}))) as { error?: string }
    return {
      error: error ?? "Le serveur n’a pas répondu correctement.",
      status: response.status,
    }
  } catch {
    return { error: "Connexion impossible : vérifie ta connexion internet.", status: 0 }
  }
}

const CHECK_EVERY = 5_000
let watcher: ReturnType<typeof setTimeout> | undefined

// Demande des nouvelles des générations en cours, même après un rechargement de la page.
function watchSeedance() {
  watcher ??= setTimeout(checkSeedance, CHECK_EVERY)
}

const isFollowed = (video: Video) => Boolean(video.job && !video.clip && !video.failed && !video.paused)

// Au chargement et à chaque changement de compte : les vidéos en pause sont peut-être de nouveau accessibles.
export function resumePaused() {
  for (const video of store.getItems()) if (video.paused) store.update(video.id, { paused: undefined })
  if (store.getItems().some(isFollowed)) watchSeedance()
}

async function checkSeedance() {
  const running = store.getItems().filter(isFollowed)
  await Promise.all(running.map(check))
  watcher = undefined
  if (store.getItems().some(isFollowed)) watchSeedance()
}

async function check(video: Video) {
  const answer = await ask("/api/video/status", video.job)
  if ("error" in answer) {
    // Une coupure passagère ne compte pas : seule la tâche sait si la génération a échoué.
    if (answer.status === 422) store.update(video.id, { failed: answer.error })
    if (answer.status === 403) store.update(video.id, { paused: answer.error })
    return
  }
  if (answer.response.headers.get("content-type")?.includes("json")) {
    const { waiting = false } = (await answer.response.json()) as { waiting?: boolean }
    if (waiting !== Boolean(video.waiting)) store.update(video.id, { waiting })
    return
  }
  try {
    const file = await answer.response.blob()
    const clip = await readClip(new File([file], `${video.id}.mp4`, { type: file.type }))
    if (!clip) return store.update(video.id, { failed: "La vidéo reçue est illisible." })
    // Même identifiant dans tous les onglets : le fichier n’est gardé qu’une fois.
    const kept = { ...clip, id: video.id }
    const poster = await firstFrame(file, asIs(kept)).catch(() => undefined)
    // Sans attente entre les deux : un enregistrement entre-temps effacerait un fichier que rien ne cite encore.
    store.addFile(video.id, file)
    store.update(video.id, {
      clip: kept,
      poster,
      ratio: outputRatio(asIs(kept)),
      readyAt: Date.now(),
    })
  } catch {
    // Téléchargement coupé : nouvel essai au prochain passage.
  }
}

// La vidéo sans aucune modification.
export const asIs = (clip: Clip): Edit => ({ tool: "original", option: "", framing: 50, clip })

// Envoie la vidéo obtenue dans « Modifier ».
export function editVideo(video: Video) {
  if (video.clip) updateForm({ clip: { ...video.clip, name: `${video.prompt.slice(0, 40) || "Vidéo"}.mp4` } })
}

// Reprend les réglages d’une vidéo dans le formulaire.
export function recreate(video: Video) {
  if (!video.edit) return updateForm(withCurrentModel(settingsOf(video)))
  const { clip, tool, option, framing } = video.edit
  updateForm({ clip, framing, options: { ...store.getForm().options, [tool]: option } })
}

export async function importClip(file: File | undefined) {
  if (!file) return
  const clip = await readClip(file)
  if (!clip) return
  store.addFile(clip.id, file)
  updateForm({ clip })
}

const DEFAULTS: Record<string, string> = { reframe: "9:16" }
export const optionOf = (tool: EditTool, form: Pick<VideoForm, "options">) =>
  form.options[tool.id] ?? DEFAULTS[tool.id] ?? tool.options?.[0] ?? ""

export function chooseOption(tool: EditTool, option: string) {
  updateForm({ options: { ...store.getForm().options, [tool.id]: option } })
}

// Garde la vidéo modifiée dans l’historique. Renvoie le message d’erreur s’il manque quelque chose.
// Les outils d’IA sont simulés : la vidéo reste telle quelle. C’est ici qu’un vrai moteur se brancherait.
export async function applyEdit(tool: EditTool): Promise<string> {
  const form = store.getForm()
  const option = optionOf(tool, form).trim()
  if (!form.clip) return "Choisis d’abord une vidéo."
  if (!option) return "Dis ce que tu veux changer."
  const edit: Edit = { tool: tool.id, option, framing: form.framing, clip: form.clip }
  const file = store.getFile(form.clip.id)
  const poster = file ? await firstFrame(file, edit).catch(() => "") : ""
  if (!poster) return "Cette vidéo ne peut plus être lue : importe-la à nouveau."
  store.add(
    [
      {
        ...settingsOf(form),
        prompt: labelOf(edit),
        presetId: "general",
        model: tool.name,
        duration: Math.max(1, Math.round(totalOf(edit))),
        ratio: outputRatio(edit),
        resolution: `${Math.min(form.clip.width, form.clip.height)}p`,
        start: poster,
        end: "",
        edit,
      },
    ],
    needsAi(tool.id) ? undefined : 0
  )
  if (!needsAi(tool.id)) notify("Vidéo modifiée")
  return ""
}

export const toolOf = (id: string) => EDIT_TOOLS.find((tool) => tool.id === id)!

export const sceneOf = (video: Pick<Video, "scene" | "poster" | "start" | "presetId">) =>
  video.poster
    ? `url("${video.poster}")`
    : video.start
      ? `url("${video.start}")`
      : (video.scene ?? presetById(video.presetId).scene)
