"use client"

import { createCreationStore, type Creation } from "./creation-store"
import { EXAMPLES, pictures } from "./images"
import type { Picture } from "./picture"

// État de la création d’images. Le fonctionnement commun est dans creation-store.ts.

export type ImageForm = {
  prompt: string
  subject: string
  ratio: string
  count: number
  reference: string
}

export type GeneratedImage = Creation &
  Picture & { prompt: string; subject: string; reference: string; example?: boolean }

const store = createCreationStore<ImageForm, GeneratedImage>({
  name: "openstudio-image",
  emptyForm: { prompt: "", subject: "Scène", ratio: "16:9", count: 4, reference: "" },
  examples: EXAMPLES.map((image) => ({
    ...image,
    reference: "",
    example: true,
    createdAt: Date.UTC(2026, 10, 26, 12),
    readyAt: 0,
    favorite: false,
  })),
  generationMs: 8_000,
  readyNotice: (count) => (count > 1 ? "Tes images sont prêtes" : "Ton image est prête"),
})

export const useImageStore = store.useStore
export const { updateForm: updateImageForm, toggleFavorite: toggleFavoriteImage, remove: removeImage } = store

// Lance une génération. Renvoie false s’il manque de quoi décrire l’image.
export function generateImages(): boolean {
  const { count, ...form } = store.getForm()
  const prompt = form.prompt.trim()
  if (!prompt && !form.reference) {
    store.setError("Décris ton image ou ajoute une image de référence.")
    return false
  }
  const settings = { ...form, prompt }
  const seed = Math.floor(Math.random() * 1000)
  store.add(pictures(settings, count, seed).map((picture) => ({ ...settings, ...picture })))
  return true
}

// Reprend la description et les réglages d’une image dans la barre de création.
export const recreateImage = ({ prompt, subject, ratio, reference }: GeneratedImage) =>
  updateImageForm({ prompt, subject, ratio, reference })
