import type { VideoSettings } from "./video-store"

// Ce que l’interface et le serveur doivent savoir de Seedance, sans aucune clé.
// Le même moteur est joignable de deux façons :
// - « higgsfield » : les crédits d’un forfait Higgsfield, par leur outil installé sur ce PC ;
// - « vercel » : du crédit Vercel AI Gateway, avec une clé.
// Limites et tarifs relevés le 27 décembre 2026.

const SIZES: Record<string, { width: number; height: number }> = {
  "480p": { width: 854, height: 480 },
  "720p": { width: 1280, height: 720 },
  "1080p": { width: 1920, height: 1080 },
}

type SeedanceModel = {
  via: "higgsfield" | "vercel"
  id: string
  // higgsfield : crédits par seconde. vercel : dollars par million de jetons.
  prices: Record<string, number>
}

const SEEDANCE_MODELS: Record<string, SeedanceModel> = {
  // Les identifiants sont ceux de « higgsfield model list --video » : le site en propose d’autres.
  "Seedance 2.0 Mini · Higgsfield": {
    via: "higgsfield",
    id: "seedance_2_0_mini",
    prices: { "480p": 0.5, "720p": 1 },
  },
  "Seedance 2.5 · Higgsfield": {
    via: "higgsfield",
    id: "seedance_2_5",
    prices: { "480p": 3, "720p": 7, "1080p": 16 },
  },
  "Seedance 2.5": {
    via: "vercel",
    id: "bytedance/seedance-2.5",
    prices: { "480p": 10.7, "720p": 10.7, "1080p": 11.7 },
  },
  "Seedance 2.6 Flash": {
    via: "vercel",
    id: "bytedance/seedance-2.6-flash",
    prices: { "480p": 4.16, "720p": 3.76, "1080p": 3.36 },
  },
}

// Un site publié ne propose que la démonstration, sauf avec OPENSTUDIO_PUBLIC=oui (voir next.config.ts). Même alors,
// les modèles Higgsfield n’y sont pas : leur outil n’existe que sur le PC connecté.
const PUBLISHED = process.env.NODE_ENV === "production"
const isOffered = ({ via }: SeedanceModel) =>
  !PUBLISHED || (process.env.NEXT_PUBLIC_REAL_VIDEO === "oui" && via === "vercel")

export const SEEDANCE_NAMES = Object.keys(SEEDANCE_MODELS).filter((name) => isOffered(SEEDANCE_MODELS[name]))
// Sans vrai modèle, le premier modèle de démonstration de studio.ts.
export const DEFAULT_MODEL = SEEDANCE_NAMES[0] ?? "Aurora 2.0"

export const seedanceModel = (name: string): SeedanceModel | undefined =>
  Object.hasOwn(SEEDANCE_MODELS, name) ? SEEDANCE_MODELS[name] : undefined

// Un modèle retiré ou non proposé ici, encore cité par un enregistrement, laisse la place au modèle par défaut.
const RETIRED = ["Seedance 2.6 Flash · Higgsfield"]
const isMissing = (name: string) =>
  RETIRED.includes(name) || (seedanceModel(name) !== undefined && !SEEDANCE_NAMES.includes(name))

export function withCurrentModel<T extends Pick<VideoSettings, "model" | "resolution">>(settings: T): T {
  if (!isMissing(settings.model)) return settings
  const resolution = resolutionsOf(DEFAULT_MODEL).includes(settings.resolution) ? settings.resolution : "720p"
  return { ...settings, model: DEFAULT_MODEL, resolution }
}

export const resolutionsOf = (name: string) => Object.keys(seedanceModel(name)?.prices ?? {})

const FRAMES_PER_SECOND = 24
const amount = (value: number, digits: number) =>
  value.toLocaleString("fr-FR", { minimumFractionDigits: digits, maximumFractionDigits: 2 })

// Le prix d’une génération, en toutes lettres. Vide pour un modèle de démonstration.
export function priceOf({
  model,
  resolution,
  duration,
}: Pick<VideoSettings, "model" | "resolution" | "duration">): string {
  const seedance = seedanceModel(model)
  const price = seedance?.prices[resolution]
  if (!seedance || !price) return ""
  if (seedance.via === "higgsfield") return `${amount(price * duration, 0)} crédits de ton forfait Higgsfield`
  // ByteDance facture au « jeton » : largeur × hauteur × images / 1024.
  const { width, height } = SIZES[resolution]
  const tokens = (width * height * FRAMES_PER_SECOND * duration) / 1024
  return `environ ${amount((tokens * price) / 1_000_000, 2)} $ de crédit Vercel`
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

// requestId : le même pour deux envois de la même demande, voir request-id.ts.
export type VideoPost = VideoRequest & { requestId?: string; presetId: string }

// Les choix gardés dans la base. Les images de départ n’y sont pas.
export type VideoChoices = Omit<VideoRequest, "start" | "end"> & { presetId: string }

// Une vidéo du compte, telle que le serveur la décrit. Le fichier se lit à /api/video/<id>/file.
export type VideoRecord = {
  id: string
  status: "queued" | "running" | "ready" | "failed"
  error: string | null
  settings: VideoChoices
  favorite: boolean
  createdAt: number
  finishedAt: number | null
}
// complete : aucune vidéo plus ancienne n’a été laissée de côté.
export type VideoList = { user: string; complete: boolean; videos: VideoRecord[] }

// Relie une création du navigateur à la vidéo du compte.
export type VideoJob = { id: string; user: string }
