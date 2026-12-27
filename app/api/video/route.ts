import { tasks } from "@trigger.dev/sdk"

import {
  resolutionsOf,
  SEEDANCE_NAMES,
  seedanceModel,
  type VideoJob,
  type VideoPost,
  type VideoRequest,
} from "@/lib/seedance"
import {
  authorize,
  fail,
  failFromTrigger,
  missingVercelKey,
  overQuota,
  ownerTag,
  readJson,
} from "@/lib/server/video-api"
import { DURATIONS, RATIOS } from "@/lib/studio"
import type { generateVideo } from "@/src/trigger/generate-video"

const MAX_PROMPT = 4000
// Trigger.dev accepte 3 Mo par demande, soit deux images de cette taille et la description.
const MAX_IMAGE = 1_400_000
const MAX_BODY = 2 * MAX_IMAGE + 100_000
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i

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
  if (!model || !SEEDANCE_NAMES.includes(model)) return "Modèle inconnu."
  if (!ratio || !RATIOS.includes(ratio)) return "Format inconnu."
  if (!resolution || !resolutionsOf(model).includes(resolution)) return "Résolution inconnue."
  if (!duration || !DURATIONS.includes(duration)) return "Durée inconnue."
  return { model, prompt, ratio, resolution, duration, sound: sound === true, start, end }
}

// Confie la génération à la tâche de fond src/trigger/generate-video.ts, et répond aussitôt.
export async function POST(request: Request) {
  const access = await authorize(request)
  if ("refusal" in access) return access.refusal
  const body = await readJson<VideoPost>(request, MAX_BODY)
  if (body instanceof Response) return body
  const settings = read(body)
  if (typeof settings === "string") return fail(settings, 400)
  if (seedanceModel(settings.model)?.via === "vercel") {
    const missing = missingVercelKey(Boolean(settings.start))
    if (missing) return missing
  }
  const requestId = UUID.test(body?.requestId ?? "") ? body!.requestId! : crypto.randomUUID()
  try {
    const refusal = await overQuota(access.user)
    if (refusal) return refusal
    const run = await tasks.trigger<typeof generateVideo>("generate-video", settings, {
      // La même demande envoyée deux fois retrouve la même tâche : une seule vidéo est créée et payée.
      idempotencyKey: `${access.user}:${requestId}`,
      idempotencyKeyTTL: "2h",
      tags: ownerTag(access.user),
    })
    return Response.json({ run: run.id } satisfies VideoJob)
  } catch (error) {
    return failFromTrigger(error)
  }
}
