"use client"

import { EXAMPLES, voiceById, type AudioMode } from "./audio"
import { readSource } from "./audio-engine"
import { createCreationStore, type Creation } from "./creation-store"
import { notify } from "./notice"

// État de la création audio. Le fonctionnement commun est dans creation-store.ts.

// Le son d’un fichier importé, gardé à part sous son identifiant.
export type Source = { id: string; name: string; duration: number }

export type AudioForm = {
  // Le dernier outil utilisé, repris sur l’historique.
  mode: AudioMode
  text: string
  voice: string
  pace: string
  source: Source | null
  language: string
  lips: string
  sounds: string[]
  music: boolean
  notes: string
}

export type AudioItem = Creation & AudioForm & { example?: boolean }

const EMPTY_FORM: AudioForm = {
  mode: "speech",
  text: "",
  voice: "awa",
  pace: "Normal",
  source: null,
  language: "Anglais",
  lips: "Oui",
  sounds: ["Vagues", "Pas"],
  music: true,
  notes: "",
}

const store = createCreationStore<AudioForm, AudioItem>({
  name: "openstudio-audio",
  emptyForm: EMPTY_FORM,
  examples: EXAMPLES.map(({ id, voice, text, day }) => ({
    ...EMPTY_FORM,
    id,
    voice,
    text,
    example: true,
    createdAt: day,
    readyAt: 0,
    favorite: false,
  })),
  generationMs: 4_000,
  readyNotice: (count) => (count > 1 ? "Tes sons sont prêts" : "Ton son est prêt"),
  filesOf: (form, items) => [form, ...items].flatMap(({ source }) => (source ? [source.id] : [])),
})

export const useAudioStore = store.useStore
export const { updateForm: updateAudioForm, toggleFavorite: toggleFavoriteAudio, remove: removeAudio } = store
export const getSourceFile = store.getFile

// Ce qui empêche de lancer la génération, ou une chaîne vide.
function missingFor(mode: AudioMode, { text, source, sounds, music }: AudioForm) {
  if (mode === "speech") return text.trim() ? "" : "Écris le texte à lire."
  if (mode === "effects") return sounds.length || music ? "" : "Choisis au moins un son ou la musique."
  return source ? "" : "Ajoute d’abord une vidéo ou un enregistrement."
}

// Lance une génération. Renvoie le message d’erreur s’il manque quelque chose.
export function generateAudio(mode: AudioMode): string {
  const form = store.getForm()
  const error = missingFor(mode, form)
  if (error) return error
  updateAudioForm({ mode })
  store.add([{ ...form, mode, text: form.text.trim(), notes: form.notes.trim() }])
  return ""
}

// Reprend les réglages d’une création, sans toucher à ceux des autres outils.
export function recreateAudio({
  mode,
  text,
  voice,
  pace,
  source,
  language,
  lips,
  sounds,
  music,
  notes,
}: AudioItem) {
  updateAudioForm({
    mode,
    ...{
      speech: { text, voice, pace },
      voice: { source, voice },
      translate: { source, language, lips },
      effects: { source, sounds, music, notes },
    }[mode],
  })
}

export async function importSource(file: File | undefined) {
  if (!file) return
  const sound = await readSource(file)
  if (!sound) return
  const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`
  store.addFile(id, sound.file)
  updateAudioForm({ source: { id, name: file.name, duration: sound.duration } })
  notify("Son importé")
}

const list = (names: string[]) => names.join(", ").replace(/, ([^,]*)$/, " et $1")

export const titleOf = (item: AudioItem) =>
  ({
    speech: voiceById(item.voice).name,
    voice: `Voix de ${voiceById(item.voice).name}`,
    translate: `Doublage en ${item.language.toLowerCase()}`,
    effects: list([...item.sounds, ...(item.music ? ["Musique"] : [])]),
  })[item.mode]

export const summaryOf = (item: AudioItem) =>
  item.mode === "speech"
    ? item.text
    : item.notes && item.mode === "effects"
      ? item.notes
      : (item.source?.name ?? "Ambiance de 10 secondes")
