import { logger, metadata, task, wait } from "@trigger.dev/sdk"

import { seedanceModel, type VideoRequest } from "@/lib/seedance"
import { VideoError, type Engine, type Operation } from "@/lib/server/engine"
import { higgsfieldEngine } from "@/lib/server/higgsfield"
import { vercelEngine } from "@/lib/server/vercel"

const ENGINES = { higgsfield: higgsfieldEngine, vercel: vercelEngine }

const CHECK_EVERY_SECONDS = 10
const GIVE_UP_AFTER_MINUTES = 60
// Échecs de suite tolérés en demandant des nouvelles : environ cinq minutes de coupure.
const MAX_MISSES = 30

async function follow(engine: Engine, model: string, operation: Operation) {
  const checks = (GIVE_UP_AFTER_MINUTES * 60) / CHECK_EVERY_SECONDS
  let misses = 0
  for (let check = 0; check < checks; check++) {
    await wait.for({ seconds: CHECK_EVERY_SECONDS })
    try {
      const status = await engine.status(model, operation)
      misses = 0
      if (status.state === "ready") return status.url
      if (status.state === "failed") throw new VideoError(status.reason, { cause: "final" })
    } catch (error) {
      if (error instanceof VideoError && error.cause === "final") throw error
      // Une coupure passagère ne fait pas perdre une vidéo déjà payée.
      logger.warn("Pas de nouvelles de la génération", { error: String(error), misses: ++misses })
      if (misses >= MAX_MISSES) {
        const reason = error instanceof VideoError ? error.message : "Le fournisseur ne répond plus."
        throw new VideoError(`${reason} La vidéo est peut-être prête chez lui.`)
      }
    }
  }
  throw new VideoError(
    "La génération dure anormalement longtemps : elle est peut-être prête chez le fournisseur."
  )
}

// Crée une vidéo avec Seedance, du lancement jusqu’à l’adresse du fichier.
// Elle continue même si le navigateur est fermé. Déclenchée par app/api/video, suivie par app/api/video/status.
export const generateVideo = task({
  id: "generate-video",
  // Une relance automatique paierait une seconde vidéo.
  retry: { maxAttempts: 1 },
  queue: { concurrencyLimit: 3 },
  // Temps de travail réel, hors attentes.
  maxDuration: 900,
  run: async (settings: VideoRequest) => {
    const model = seedanceModel(settings.model)
    if (!model) throw new VideoError("Modèle inconnu.")
    const engine = ENGINES[model.via]

    const { operation, clean } = await engine.start(model.id, settings)
    // Visible dans Trigger.dev : permet de retrouver la vidéo si la tâche est interrompue.
    metadata.set("operation", operation)
    logger.info("Génération lancée", { model: settings.model, operation })

    try {
      return { url: await follow(engine, model.id, operation), model: settings.model, operation }
    } finally {
      await clean?.().catch((error) => logger.warn("Images de départ non effacées", { error: String(error) }))
    }
  },
})
