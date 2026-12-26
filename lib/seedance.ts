import type { VideoSettings } from "./video-store"

// Ce que l’interface et le serveur doivent savoir de Seedance, sans aucune clé.
// Limites et tarifs relevés le 26 décembre 2026 : https://vercel.com/ai-gateway/models/bytedance/seedance-2.5

export const SEEDANCE = "Seedance 2.5"

const SIZES: Record<string, { width: number; height: number; dollarsPerMillion: number }> = {
  "480p": { width: 854, height: 480, dollarsPerMillion: 10.7 },
  "720p": { width: 1280, height: 720, dollarsPerMillion: 10.7 },
  "1080p": { width: 1920, height: 1080, dollarsPerMillion: 11.7 },
}
export const SEEDANCE_RESOLUTIONS = Object.keys(SIZES)

const FRAMES_PER_SECOND = 24

// Prix estimé en dollars. ByteDance facture au « jeton » : largeur × hauteur × images / 1024.
export function estimateCost({ resolution, duration }: Pick<VideoSettings, "resolution" | "duration">) {
  const { width, height, dollarsPerMillion } = SIZES[resolution] ?? SIZES["720p"]
  const tokens = (width * height * FRAMES_PER_SECOND * duration) / 1024
  return (tokens * dollarsPerMillion) / 1_000_000
}

export const sizeOf = (resolution: string): `${number}x${number}` => {
  const { width, height } = SIZES[resolution]
  return `${width}x${height}`
}

// Ce que l’interface envoie, et ce que le serveur répond.
export type VideoRequest = {
  prompt: string
  ratio: string
  resolution: string
  duration: number
  sound: boolean
  start: string
  end: string
}

// operation : référence de la génération, rendue par l’AI SDK. inputs : images déposées le temps du calcul.
export type VideoJob = { operation: unknown; inputs: string[] }
