import { del } from "@vercel/blob"
import { experimental_getVideoStatus as getVideoStatus } from "ai"

import { seedanceModel, type VideoJob } from "@/lib/seedance"
import { higgsfieldStatus, HiggsfieldError, isJobId } from "@/lib/server/higgsfield"
import { explain, fail, failFrom, INPUT_FOLDER, missingKey, refuse } from "@/lib/server/video-api"

// Seules les images déposées par OpenStudio peuvent être effacées.
const isInput = (url: unknown): url is string => {
  try {
    return typeof url === "string" && new URL(url).pathname.startsWith(`/${INPUT_FOLDER}`)
  } catch {
    return false
  }
}

async function sendVideo(url: string, signal: AbortSignal) {
  const file = await fetch(url, { signal })
  if (!file.ok || !file.body) throw new Error(`téléchargement impossible (${file.status})`)
  return new Response(file.body, { headers: { "content-type": "video/mp4" } })
}

// Où en est une génération ? Répond { status: "pending" }, une erreur, ou directement le fichier vidéo.
export async function POST(request: Request) {
  const refusal = refuse(request)
  if (refusal) return refusal
  const job = (await request.json().catch(() => null)) as VideoJob | null
  const model = seedanceModel(job?.model)
  if (!job?.operation || !model) return fail("Demande illisible.", 400)

  if (model.via === "higgsfield") {
    if (!isJobId(job.operation)) return fail("Demande illisible.", 400)
    try {
      const status = await higgsfieldStatus(job.operation)
      if (status.state === "pending") return Response.json({ status: "pending" })
      if (status.state === "failed") return fail(status.reason, 422)
      return await sendVideo(status.url, request.signal)
    } catch (error) {
      return error instanceof HiggsfieldError ? fail(error.message, 502) : failFrom(error)
    }
  }

  const noKey = missingKey()
  if (noKey) return noKey
  const clean = async () => {
    const inputs = (Array.isArray(job.inputs) ? job.inputs : []).filter(isInput)
    if (inputs.length && process.env.BLOB_READ_WRITE_TOKEN) await del(inputs).catch(() => {})
  }

  try {
    const result = await getVideoStatus(model.id, {
      operation: job.operation as Parameters<typeof getVideoStatus>[1]["operation"],
      abortSignal: request.signal,
    })
    if (result.status === "pending") return Response.json({ status: "pending" })
    if (result.status === "error") {
      console.error("[vidéo]", result.error)
      await clean()
      // 422 : la réponse est définitive, inutile de redemander.
      return fail(explain(result.error), 422)
    }

    const [video] = result.videos
    if (video?.type === "url") {
      const answer = await sendVideo(video.url, request.signal)
      await clean()
      return answer
    }
    if (video?.type === "base64") {
      await clean()
      return new Response(Buffer.from(video.data, "base64"), {
        headers: { "content-type": video.mediaType || "video/mp4" },
      })
    }
    return fail("Seedance n’a renvoyé aucune vidéo.", 422)
  } catch (error) {
    return failFrom(error)
  }
}
