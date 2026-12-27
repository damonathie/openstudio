import { del, put } from "@vercel/blob"
import { experimental_startVideo as startVideo } from "ai"

import { resolutionsOf, seedanceModel, sizeOf, type VideoJob, type VideoRequest } from "@/lib/seedance"
import { HiggsfieldError, startHiggsfield } from "@/lib/server/higgsfield"
import { fail, failFrom, INPUT_FOLDER, missingKey, refuse } from "@/lib/server/video-api"
import { DURATIONS, RATIOS } from "@/lib/studio"

const MAX_PROMPT = 4000
const MAX_IMAGE = 6_000_000

const isImage = (value: unknown): value is string =>
  typeof value === "string" &&
  (value === "" || (value.length < MAX_IMAGE && /^data:image\/(webp|png|jpeg);base64,/.test(value)))

// Ne garde que ce qui est attendu : ces réglages décident du prix.
function read(body: Partial<VideoRequest> | null): VideoRequest | string {
  if (!body || typeof body.prompt !== "string") return "Demande illisible."
  const { model, ratio, resolution, duration, sound, start, end } = body
  const prompt = body.prompt.trim()
  if (prompt.length > MAX_PROMPT) return "Description trop longue."
  if (!isImage(start) || !isImage(end)) return "Image illisible ou trop lourde."
  if (!prompt && !start) return "Décris ta vidéo ou ajoute une image de début."
  if (end && !start) return "Ajoute aussi une image de début : Seedance va de l’une à l’autre."
  if (!model || !seedanceModel(model)) return "Modèle inconnu."
  if (!ratio || !RATIOS.includes(ratio)) return "Format inconnu."
  if (!resolution || !resolutionsOf(model).includes(resolution)) return "Résolution inconnue."
  if (!duration || !DURATIONS.includes(duration)) return "Durée inconnue."
  return { model, prompt, ratio, resolution, duration, sound: sound === true, start, end }
}

// Seedance ne lit que des images en ligne : elles sont déposées sur Vercel Blob, puis effacées une fois la vidéo prête.
async function upload(image: string) {
  const [header, data] = image.split(",")
  const contentType = header.slice(5, header.indexOf(";"))
  const { url } = await put(
    `${INPUT_FOLDER}image.${contentType.split("/")[1]}`,
    Buffer.from(data, "base64"),
    {
      access: "public",
      addRandomSuffix: true,
      contentType,
    }
  )
  return url
}

// Lance une génération et répond aussitôt : la vidéo prend quelques minutes, voir status/route.ts.
export async function POST(request: Request) {
  const refusal = refuse(request)
  if (refusal) return refusal
  const settings = read(await request.json().catch(() => null))
  if (typeof settings === "string") return fail(settings, 400)

  const model = seedanceModel(settings.model)!
  if (model.via === "higgsfield") {
    try {
      const operation = await startHiggsfield(model.id, settings)
      return Response.json({ model: settings.model, operation, inputs: [] } satisfies VideoJob)
    } catch (error) {
      return error instanceof HiggsfieldError ? fail(error.message, 502) : failFrom(error)
    }
  }

  const noKey = missingKey()
  if (noKey) return noKey
  const images = [settings.start, settings.end].filter(Boolean)
  if (images.length && !process.env.BLOB_READ_WRITE_TOKEN) {
    return fail(
      "Pour partir d’une image, ajoute aussi BLOB_READ_WRITE_TOKEN dans .env.local. Sans image, une description suffit.",
      503
    )
  }

  const inputs: string[] = []
  try {
    for (const image of images) inputs.push(await upload(image))
    const [first, last] = inputs
    const { operation, warnings } = await startVideo({
      model: model.id,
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
    if (warnings.length) console.warn("[vidéo]", warnings)
    return Response.json({ model: settings.model, operation, inputs } satisfies VideoJob)
  } catch (error) {
    if (inputs.length) await del(inputs).catch(() => {})
    return failFrom(error)
  }
}
