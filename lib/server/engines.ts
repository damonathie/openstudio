import { seedanceModel } from "@/lib/seedance"

import { VideoError } from "./engine"
import { higgsfieldEngine } from "./higgsfield"
import { vercelEngine } from "./vercel"

const ENGINES = { higgsfield: higgsfieldEngine, vercel: vercelEngine }

// Le moteur d’un modèle, et le nom de ce modèle chez lui.
export function engineOf(name: string) {
  const model = seedanceModel(name)
  if (!model) throw new VideoError("Modèle inconnu.")
  return { engine: ENGINES[model.via], model: model.id }
}
