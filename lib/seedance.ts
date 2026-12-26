import type { VideoSettings } from "./video-store"

// Ce que l’interface et le serveur doivent savoir de Seedance, sans aucune clé.
// Limites et tarifs relevés le 26 décembre 2026 : https://ai-gateway.vercel.sh/v1/models

export const SEEDANCE = "Seedance 2.5"

const SIZES: Record<string, { width: number; height: number }> = {
  "480p": { width: 854, height: 480 },
  "720p": { width: 1280, height: 720 },
  "1080p": { width: 1920, height: 1080 },
}
export const SEEDANCE_RESOLUTIONS = Object.keys(SIZES)

// id : identifiant chez Vercel AI Gateway. prices : dollars par million de jetons, selon la résolution.
const SEEDANCE_MODELS: Record<string, { id: string; prices: Record<string, number> }> = {
  [SEEDANCE]: {
    id: "bytedance/seedance-2.5",
    prices: { "480p": 10.7, "720p": 10.7, "1080p": 11.7 },
  },
  "Seedance 2.6 Flash": {
    id: "bytedance/seedance-2.6-flash",
    prices: { "480p": 4.16, "720p": 3.76, "1080p": 3.36 },
  },
}
export const SEEDANCE_NAMES = Object.keys(SEEDANCE_MODELS)
export const isSeedance = (model: string) => SEEDANCE_NAMES.includes(model)

// Les générations lancées avant le choix du modèle venaient toutes de Seedance 2.5.
export const gatewayId = (model = SEEDANCE): string | undefined =>
  isSeedance(model) ? SEEDANCE_MODELS[model].id : undefined

const FRAMES_PER_SECOND = 24

// Prix estimé en dollars. ByteDance facture au « jeton » : largeur × hauteur × images / 1024.
export function estimateCost({
  model,
  resolution,
  duration,
}: Pick<VideoSettings, "model" | "resolution" | "duration">) {
  const { width, height } = SIZES[resolution]
  const tokens = (width * height * FRAMES_PER_SECOND * duration) / 1024
  return (tokens * SEEDANCE_MODELS[model].prices[resolution]) / 1_000_000
}

export const sizeOf = (resolution: string): `${number}x${number}` => {
  const { width, height } = SIZES[resolution]
  return `${width}x${height}`
}

// Ce que l’interface envoie, et ce que le serveur répond.
export type VideoRequest = {
  model: string
  prompt: string
  ratio: string
  resolution: string
  duration: number
  sound: boolean
  start: string
  end: string
}

// operation : référence de la génération, rendue par l’AI SDK. inputs : images déposées le temps du calcul.
export type VideoJob = { model?: string; operation: unknown; inputs: string[] }
