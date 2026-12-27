import { del, put } from "@vercel/blob"
import {
  experimental_getVideoStatus as getVideoStatus,
  RetryError,
  experimental_startVideo as startVideo,
} from "ai"

import { sizeOf } from "@/lib/seedance"

import { VideoError, type Engine, type Operation } from "./engine"

// Seedance par Vercel AI Gateway, avec l’AI SDK.

// Dossier des images de départ dans Vercel Blob.
const INPUT_FOLDER = "openstudio/images-de-depart/"

// Traduit les refus du fournisseur en phrases utiles.
function explain(error: unknown) {
  console.error("[vercel]", error)
  // Après plusieurs essais, l’AI SDK enveloppe la dernière erreur.
  const cause = RetryError.isInstance(error) ? error.lastError : error
  const message = cause instanceof Error ? cause.message : String(cause)
  const status = cause instanceof Error && "statusCode" in cause ? cause.statusCode : undefined
  if (/real person/i.test(message)) return "Seedance refuse les images où l’on reconnaît une vraie personne."
  if (/sensitive|policy|moderation|copyright/i.test(message)) {
    return "Seedance a refusé cette demande : reformule la description ou change d’image."
  }
  if (status === 401) return "La clé AI Gateway est refusée : vérifie-la dans .env.local."
  if (/add a credit card/i.test(message)) {
    return "Vercel demande une carte bancaire : ajoute-la et achète du crédit, ou choisis un modèle « · Higgsfield »."
  }
  if (status === 402 || /insufficient|credit|payment|billing/i.test(message)) {
    return "Crédit insuffisant sur Vercel AI Gateway : recharge ton compte pour générer des vidéos."
  }
  if (status === 429) return "Trop de demandes à la fois : attends une minute."
  return "La génération a échoué chez Seedance. Réessaie dans un instant."
}

// Seedance ne lit que des images en ligne : elles sont déposées sur Vercel Blob le temps du calcul.
async function upload(image: string) {
  const [header, data] = image.split(",")
  const contentType = header.slice(5, header.indexOf(";"))
  const name = `${INPUT_FOLDER}image.${contentType.split("/")[1]}`
  const { url } = await put(name, Buffer.from(data, "base64"), {
    access: "public",
    addRandomSuffix: true,
    contentType,
  })
  return url
}

const start: Engine["start"] = async (model, settings) => {
  const inputs: string[] = []
  const clean = async () => {
    if (inputs.length) await del(inputs)
  }
  try {
    for (const image of [settings.start, settings.end]) if (image) inputs.push(await upload(image))
    const [first, last] = inputs
    const { operation, warnings } = await startVideo({
      model,
      prompt: settings.prompt,
      // Avec une image de départ, la vidéo garde le format de cette image.
      aspectRatio: first ? "adaptive" : (settings.ratio as `${number}:${number}`),
      resolution: sizeOf(settings.resolution),
      duration: settings.duration,
      generateAudio: settings.sound,
      ...(first && {
        frameImages: [
          { image: first, frameType: "first_frame" as const },
          ...(last ? [{ image: last, frameType: "last_frame" as const }] : []),
        ],
      }),
    })
    if (warnings.length) console.warn("[vercel]", warnings)
    return { operation: operation as Operation, clean }
  } catch (error) {
    await clean().catch(() => {})
    throw new VideoError(explain(error))
  }
}

const status: Engine["status"] = async (model, operation) => {
  const result = await getVideoStatus(model, { operation: operation as never })
  if (result.status === "pending") return { state: "pending" }
  if (result.status === "error") return { state: "failed", reason: explain(result.error) }
  const [video] = result.videos
  if (!video || video.type === "uploaded") {
    return { state: "failed", reason: "Seedance n’a renvoyé aucune vidéo." }
  }
  return { state: "ready", url: video.type === "url" ? video.url : null }
}

export const vercelEngine: Engine = { start, status }

// Le fichier d’une vidéo que le fournisseur n’a pas mise en ligne.
export async function vercelFile(model: string, operation: Operation) {
  const result = await getVideoStatus(model, { operation: operation as never })
  const video = result.status === "completed" ? result.videos[0] : undefined
  return video?.type === "base64" ? Buffer.from(video.data, "base64") : null
}
