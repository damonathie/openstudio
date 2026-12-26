"use client"

import { firstFrame, labelOf, needsAi, outputRatio, readClip, totalOf, type Clip, type Edit } from "./clip"
import { createCreationStore, type Creation } from "./creation-store"
import { EDIT_TOOLS, type EditTool } from "./edit-tools"
import { notify } from "./notice"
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
    model: "Aurora 2.0",
    duration: 8,
    ratio: "16:9",
    resolution: "1080p",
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
  filesOf: ({ clip }, items) =>
    [clip, ...items.map((item) => item.edit?.clip)].flatMap((file) => file?.id ?? []),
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

// Lance une génération. Renvoie false s’il manque de quoi décrire la vidéo.
export function generate(): boolean {
  const form = settingsOf(store.getForm())
  const prompt = form.prompt.trim()
  if (!prompt && !form.start) {
    store.setError("Décris ta vidéo ou ajoute une image de début.")
    return false
  }
  store.add([{ ...form, prompt }])
  return true
}

// Reprend les réglages d’une vidéo dans le formulaire.
export function recreate(video: Video) {
  if (!video.edit) return updateForm(settingsOf(video))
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

export const sceneOf = (video: Pick<Video, "scene" | "start" | "presetId">) =>
  video.start ? `url("${video.start}")` : (video.scene ?? presetById(video.presetId).scene)
