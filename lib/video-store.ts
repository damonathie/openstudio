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
  type VideoList,
  type VideoPost,
  type VideoRecord,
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
    // Une vraie vidéo est gardée dans le compte ; ce navigateur en a une copie (clip) et sa vignette.
    // waiting : la tâche de fond n’a pas démarré. arriving : prête, la copie est en route.
    job?: VideoJob
    waiting?: boolean
    arriving?: boolean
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
  onLoad: () => syncOnLoad(),
  repair: withCurrentModel,
  filesOf: ({ clip }, items) =>
    [clip, ...items.map((item) => item.edit?.clip ?? item.clip)].flatMap((file) => file?.id ?? []),
})

export const useVideoStore = store.useStore
export const { updateForm, getFile: getClipFile } = store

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
  const request: Omit<VideoPost, "requestId"> = {
    model: form.model,
    prompt,
    presetId: form.presetId,
    ratio: form.ratio,
    resolution: form.resolution,
    duration: form.duration,
    sound: form.sound,
    start: form.start,
    end: form.end,
  }
  const requestId = await requestIdFor(request)
  return writing(async () => {
    const answer = await ask("/api/video", "POST", { ...request, requestId } satisfies VideoPost)
    // Sans réponse claire, le numéro est gardé : la vidéo est peut-être déjà lancée.
    if (!("error" in answer) || (answer.status >= 400 && answer.status < 500)) closeRequest()
    if ("error" in answer) {
      store.setError(answer.error)
      return answer.status === 401 ? "signed-out" : "refused"
    }
    const job = (await answer.response.json()) as VideoJob
    if (!store.getItems().some((video) => video.id === job.id)) {
      const createdAt = Date.now()
      store.put({ ...form, prompt, job, id: job.id, createdAt, readyAt: Infinity, favorite: false })
    }
    return "started"
  })
}

type Answer = { response: Response } | { error: string; status: number }

async function ask(url: string, method = "GET", body?: unknown): Promise<Answer> {
  try {
    const response = await fetch(url, {
      method,
      ...(body !== undefined && {
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      }),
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

// Les vraies vidéos sont dans le compte ; le navigateur en reprend la liste, puis copie chaque fichier.

const CHECK_EVERY = 5_000
let user: string | null = null
let watcher: ReturnType<typeof setTimeout> | undefined
let syncing = false
let loadedOnce = false
// Change au début et à la fin de chaque écriture : une liste demandée entre-temps est déjà périmée.
let writes = 0

async function writing<T>(work: () => Promise<T>): Promise<T> {
  writes++
  try {
    return await work()
  } finally {
    writes++
    watchVideos(CHECK_EVERY)
  }
}

const isFollowed = (video: Video) => Boolean(video.job && !video.clip && !video.failed && !video.paused)

// Appelé à chaque changement de compte.
export function setUser(next: string | null) {
  user = next
  if (user && store.isLoaded()) watchVideos(0)
}

function syncOnLoad() {
  // Un autre onglet enregistre souvent : seul le premier chargement interroge le compte à coup sûr.
  if (user && !loadedOnce) watchVideos(0)
  else if (store.getItems().some(isFollowed)) watchVideos(CHECK_EVERY)
  loadedOnce = true
}

function watchVideos(delay: number) {
  if (!user || syncing) return
  if (delay === 0) clearTimeout(watcher)
  else if (watcher) return
  watcher = setTimeout(sync, delay)
}

async function sync() {
  watcher = undefined
  syncing = true
  const before = writes
  const asked = user
  try {
    const answer = await ask("/api/video")
    // Une coupure passagère ne compte pas : nouvel essai au prochain passage.
    if ("error" in answer) return
    const list = (await answer.response.json()) as VideoList
    if (writes !== before || user !== asked) return
    applyList(list)
    // Une par une, de la plus récente à la plus ancienne.
    for (const record of list.videos) if (record.status === "ready" && user === asked) await fetchFile(record)
  } catch {
    // Réponse coupée : nouvel essai au prochain passage.
  } finally {
    syncing = false
    if (user !== asked) watchVideos(0)
    else if (writes !== before || store.getItems().some(isFollowed)) watchVideos(CHECK_EVERY)
  }
}

function applyList({ user: owner, complete, videos }: VideoList) {
  for (const record of videos) {
    const known = store.getItems().find((video) => video.id === record.id)
    const news: Partial<Video> = {
      favorite: record.favorite,
      failed: record.status === "failed" ? (record.error ?? "La génération a échoué.") : undefined,
      waiting: record.status === "queued" || undefined,
      arriving: (record.status === "ready" && !known?.clip) || undefined,
      paused: undefined,
    }
    if (!known) {
      const { id, settings, createdAt } = record
      const job = { id, user: owner }
      store.put({
        ...settings,
        enhance: false,
        start: "",
        end: "",
        ...news,
        id,
        job,
        createdAt,
        readyAt: Infinity,
        favorite: record.favorite,
      })
    } else if (Object.entries(news).some(([key, value]) => known[key as keyof Video] !== value)) {
      store.update(known.id, news)
    }
  }

  const kept = new Set(videos.map(({ id }) => id))
  const oldest = videos.at(-1)?.createdAt ?? 0
  for (const video of store.getItems()) {
    if (!video.job || kept.has(video.id)) continue
    if (!video.job.id) {
      // Lancée avant que les vidéos soient gardées dans le compte.
      const lost = "Cette vidéo date d’avant l’enregistrement en ligne : retrouve-la chez le fournisseur."
      if (isFollowed(video)) store.update(video.id, { failed: lost })
    } else if (video.job.user !== owner) {
      if (isFollowed(video)) store.update(video.id, { paused: "Cette vidéo appartient à un autre compte." })
    } else if (complete || video.createdAt > oldest) {
      // Supprimée depuis un autre appareil.
      store.remove(video.id)
    }
  }
}

async function fetchFile(record: VideoRecord) {
  const video = store.getItems().find(({ id }) => id === record.id)
  if (!video || video.clip) return
  const answer = await ask(`/api/video/${record.id}/file`)
  if ("error" in answer) {
    if (answer.status === 404) store.update(video.id, { failed: answer.error, arriving: undefined })
    return
  }
  try {
    const file = await answer.response.blob()
    const clip = await readClip(new File([file], `${video.id}.mp4`, { type: file.type }))
    if (!clip) {
      return store.update(video.id, {
        failed: "Ce navigateur ne peut pas lire la vidéo.",
        arriving: undefined,
      })
    }
    // Même identifiant dans tous les onglets : le fichier n’est gardé qu’une fois.
    const kept = { ...clip, id: video.id }
    const poster = await firstFrame(file, asIs(kept)).catch(() => undefined)
    // Sans attente entre les deux : un enregistrement entre-temps effacerait un fichier que rien ne cite encore.
    store.addFile(video.id, file)
    store.update(video.id, {
      clip: kept,
      poster,
      arriving: undefined,
      ratio: outputRatio(asIs(kept)),
      // Une vidéo ancienne, reprise sur un nouvel appareil, n’est pas annoncée comme une nouveauté.
      readyAt: isRecent(record) ? Date.now() : (record.finishedAt ?? Date.now()),
    })
  } catch {
    // Téléchargement coupé : nouvel essai au prochain passage.
  }
}

const isRecent = ({ finishedAt }: VideoRecord) => Date.now() - (finishedAt ?? 0) < 5 * 60_000

export function toggleFavorite(id: string) {
  store.toggleFavorite(id)
  const video = store.getItems().find((item) => item.id === id)
  if (!video?.job?.id) return
  void writing(async () => {
    const answer = await ask(`/api/video/${id}`, "PATCH", { favorite: video.favorite })
    if ("error" in answer) notify("Favori non enregistré dans ton compte")
  })
}

export function removeVideo(id: string, notice: string) {
  const video = store.getItems().find((item) => item.id === id)
  store.remove(id, notice)
  if (!video?.job?.id) return
  void writing(async () => {
    const answer = await ask(`/api/video/${id}`, "DELETE")
    // Déjà absente du compte : rien à faire.
    if (!("error" in answer) || answer.status === 404) return
    // Remise en place : la vidéo existe toujours. Sa copie est effacée d’ici, elle sera reprise dans le compte.
    if (!store.getItems().some((item) => item.id === id)) {
      store.put({ ...video, clip: undefined, readyAt: Infinity })
    }
    notify(`Suppression impossible : ${answer.error}`)
  })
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
