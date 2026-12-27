import { logger, metadata, retry, task, wait } from "@trigger.dev/sdk"

import type { VideoRequest } from "@/lib/seedance"
import { closeDb } from "@/lib/server/db"
import { VideoError, type Engine, type Operation } from "@/lib/server/engine"
import { engineOf } from "@/lib/server/engines"
import { missingStorage } from "@/lib/server/storage"
import { failVideo, saveOperation, startVideo } from "@/lib/server/videos"

import { saveVideo } from "./save-video"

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
      if (status.state === "ready") return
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

async function create(video: string, settings: VideoRequest, runId: string) {
  const { engine, model } = engineOf(settings.model)
  // Vérifié avant de payer : sans stockage ni base, la vidéo serait perdue.
  const missing = missingStorage()
  if (missing.length) {
    throw new VideoError(
      `Réglages manquants pour les tâches de fond : ${missing.join(", ")}. Voir le README.`
    )
  }
  // Supprimée avant d’avoir commencé, ou déjà lancée.
  if (!(await startVideo(video, runId))) return

  const { operation, clean } = await engine.start(model, settings)
  // Visible dans Trigger.dev : permet de retrouver la vidéo même si la base ne répond plus.
  metadata.set("operation", operation)
  logger.info("Génération lancée", { video, model: settings.model, operation })
  try {
    // La vidéo est déjà payée : une base brièvement coupée ne doit pas la faire perdre.
    await retry.onThrow(() => saveOperation(video, operation), { maxAttempts: 5, minTimeoutInMs: 1000 })
    await closeDb()
    await follow(engine, model, operation)
  } finally {
    await clean?.().catch((error) => logger.warn("Images de départ non effacées", { error: String(error) }))
  }

  const saved = await saveVideo.triggerAndWait({ video })
  if (!saved.ok) {
    throw new VideoError(
      "La vidéo est créée, mais son enregistrement a échoué. Relance la tâche save-video dans Trigger.dev : cela ne coûte rien."
    )
  }
}

// Crée une vidéo avec Seedance, du lancement jusqu’au fichier enregistré dans le stockage.
// Elle continue même si le navigateur est fermé. Déclenchée par app/api/video ; son avancement est dans la base.
export const generateVideo = task({
  id: "generate-video",
  // Une relance automatique paierait une seconde vidéo.
  retry: { maxAttempts: 1 },
  queue: { concurrencyLimit: 3 },
  // Temps de travail réel, hors attentes.
  maxDuration: 900,
  run: async ({ video, ...settings }: VideoRequest & { video: string }, { ctx }) => {
    try {
      await create(video, settings, ctx.run.id)
      return { video }
    } catch (error) {
      // Seules nos propres explications sont montrées ; le reste se lit dans Trigger.dev.
      const reason =
        error instanceof VideoError
          ? error.message
          : "La génération a échoué. Le détail est dans ton tableau de bord Trigger.dev."
      await failVideo(video, reason).catch((failure) =>
        logger.error("Échec non noté dans la base", { error: String(failure) })
      )
      throw error
    } finally {
      await closeDb()
    }
  },
})
