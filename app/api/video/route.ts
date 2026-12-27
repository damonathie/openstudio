import { runs, tasks } from "@trigger.dev/sdk"

import {
  resolutionsOf,
  SEEDANCE_NAMES,
  seedanceModel,
  type VideoChoices,
  type VideoJob,
  type VideoList,
  type VideoPost,
  type VideoRequest,
} from "@/lib/seedance"
import {
  authorize,
  canReachTrigger,
  closedToCreation,
  dailyLimit,
  fail,
  failFromDatabase,
  failFromTrigger,
  isUuid,
  missingVercelKey,
  readJson,
} from "@/lib/server/video-api"
import {
  attachRun,
  failVideo,
  LIST_LIMIT,
  listVideos,
  reserveVideo,
  type Reserved,
} from "@/lib/server/videos"
import { DURATIONS, presetById, RATIOS } from "@/lib/studio"
import type { generateVideo } from "@/src/trigger/generate-video"

const MAX_PROMPT = 4000
// Trigger.dev accepte 3 Mo par demande, soit deux images de cette taille et la description.
const MAX_IMAGE = 1_400_000
const MAX_BODY = 2 * MAX_IMAGE + 100_000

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

// L’effet choisi est décrit au moteur à la suite de la description.
function withEffect(settings: VideoRequest, presetId: string): VideoRequest {
  if (presetId === "general") return settings
  const effect = `Effet visuel et mouvement de caméra : ${presetById(presetId).name}.`
  return { ...settings, prompt: `${settings.prompt}\n${effect}`.trim() }
}

// Réserve la vidéo dans la base, puis confie sa création à src/trigger/generate-video.ts, et répond aussitôt.
export async function POST(request: Request) {
  const access = await authorize(request)
  if ("refusal" in access) return access.refusal
  const closed = closedToCreation()
  if (closed) return closed
  const body = await readJson<VideoPost>(request, MAX_BODY)
  if (body instanceof Response) return body
  const settings = read(body)
  if (typeof settings === "string") return fail(settings, 400)
  if (seedanceModel(settings.model)?.via === "vercel") {
    const missing = missingVercelKey(Boolean(settings.start))
    if (missing) return missing
  }
  const { user } = access
  const requestId = isUuid(body?.requestId) ? body.requestId : crypto.randomUUID()
  // Un effet inconnu devient l’effet général.
  const presetId = presetById(String(body?.presetId)).id
  const { model, prompt, ratio, resolution, duration, sound } = settings
  const choices: VideoChoices = { model, prompt, ratio, resolution, duration, sound, presetId }

  let video: Reserved | null
  const limit = dailyLimit()
  try {
    video = await reserveVideo(user, requestId, choices, limit)
  } catch (error) {
    return failFromDatabase(error)
  }
  if (!video) {
    return fail(`Limite atteinte : ${limit} vidéo${limit > 1 ? "s" : ""} par personne sur 24 heures.`, 429)
  }
  if (!video.runId) {
    try {
      const run = await tasks.trigger<typeof generateVideo>(
        "generate-video",
        { ...withEffect(settings, presetId), video: video.id },
        // La même demande envoyée deux fois retrouve la même tâche : une seule vidéo est créée et payée.
        { idempotencyKey: `${user}:${requestId}`, idempotencyKeyTTL: "2h", tags: `user:${user}` }
      )
      // Si cette écriture échoue, la tâche notera elle-même son numéro en commençant.
      await attachRun(video.id, run.id).catch((error) => console.error("[videos]", error))
    } catch (error) {
      return failFromTrigger(error)
    }
  }
  return Response.json({ id: video.id, user } satisfies VideoJob)
}

const DAY = 24 * 60 * 60_000
const INTERRUPTED = "La tâche a été interrompue : la vidéo est peut-être prête chez le fournisseur."
const ENDINGS: Partial<Record<Awaited<ReturnType<typeof runs.retrieve>>["status"], string>> = {
  EXPIRED:
    "La tâche n’a pas démarré à temps, rien n’a été facturé. Lance npx trigger.dev@latest dev dans un second terminal, puis recommence.",
  FAILED: "La génération a échoué. Le détail est dans ton tableau de bord Trigger.dev.",
  CANCELED: INTERRUPTED,
  CRASHED: INTERRUPTED,
  SYSTEM_FAILURE: INTERRUPTED,
  TIMED_OUT: INTERRUPTED,
}

// Une tâche arrêtée net n’a pas pu le noter dans la base : Trigger.dev le sait. Renvoie l’explication, s’il y en a une.
async function endingOf(runId: string, createdAt: number) {
  if (Date.now() - createdAt > DAY) return "Cette vidéo n’est jamais arrivée. Le détail est dans Trigger.dev."
  if (!canReachTrigger()) return
  try {
    return ENDINGS[(await runs.retrieve(runId)).status]
  } catch (error) {
    // Tâche d’un autre environnement, ou coupure : rien n’est certain.
    console.warn("[trigger.dev]", error instanceof Error ? error.message : error)
  }
}

// Les vidéos du compte, les plus récentes d’abord.
export async function GET(request: Request) {
  const access = await authorize(request)
  if ("refusal" in access) return access.refusal
  try {
    let listed = await listVideos(access.user)
    const running = listed.filter(({ status }) => status === "queued" || status === "running")
    const endings = await Promise.all(
      running.map(async ({ id, runId, createdAt }) => {
        const reason = await endingOf(runId!, createdAt)
        if (reason) await failVideo(id, reason)
        return reason
      })
    )
    if (endings.some(Boolean)) listed = await listVideos(access.user)
    // runId ne regarde que le serveur.
    const videos = listed.map(({ runId, ...video }) => (void runId, video))
    const complete = videos.length < LIST_LIMIT
    return Response.json({ user: access.user, complete, videos } satisfies VideoList)
  } catch (error) {
    return failFromDatabase(error)
  }
}
