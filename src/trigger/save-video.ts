import { logger, task } from "@trigger.dev/sdk"

import { closeDb } from "@/lib/server/db"
import { engineOf } from "@/lib/server/engines"
import { deleteFile, putFile } from "@/lib/server/storage"
import { findVideo, finishVideo } from "@/lib/server/videos"

const MAX_BYTES = 200 * 1024 * 1024

async function download(url: string) {
  const response = await fetch(url, { signal: AbortSignal.timeout(180_000) })
  if (!response.ok) throw new Error(`Le fournisseur répond ${response.status} au lieu du fichier.`)
  if (Number(response.headers.get("content-length")) > MAX_BYTES) throw new Error("Fichier trop lourd.")
  return new Uint8Array(await response.arrayBuffer())
}

// Copie une vidéo terminée chez le fournisseur dans le stockage. Le lien du fournisseur expire : un nouveau est demandé
// à chaque essai. Ne coûte rien : peut être relancée autant de fois que nécessaire, même à la main dans Trigger.dev.
export const saveVideo = task({
  id: "save-video",
  retry: { maxAttempts: 5, minTimeoutInMs: 2000, maxTimeoutInMs: 60_000, factor: 3 },
  run: async ({ video: id }: { video: string }) => {
    try {
      const video = await findVideo(id)
      if (!video) return { saved: false, reason: "Vidéo supprimée." }
      if (video.fileKey) return { saved: true }
      if (!video.operation) return { saved: false, reason: "Vidéo jamais lancée chez le fournisseur." }

      const { engine, model } = engineOf(video.settings.model)
      const status = await engine.status(model, video.operation)
      if (status.state !== "ready") throw new Error("La vidéo n’est pas prête chez le fournisseur.")
      const file = typeof status.file === "string" ? await download(status.file) : status.file
      if (!file.byteLength) throw new Error("Le fichier reçu est vide.")

      const key = `videos/${video.user}/${id}.mp4`
      await putFile(key, file, "video/mp4")
      // Supprimée pendant la copie : le fichier ne doit pas rester.
      if (!(await finishVideo(id, key, file.byteLength))) {
        await deleteFile(key)
        return { saved: false, reason: "Vidéo supprimée." }
      }
      logger.info("Vidéo enregistrée", { key, bytes: file.byteLength })
      return { saved: true }
    } finally {
      await closeDb()
    }
  },
})
