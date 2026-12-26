import { del } from "@vercel/blob"
import { experimental_getVideoStatus as getVideoStatus } from "ai"

import { gatewayId, type VideoJob } from "@/lib/seedance"
import { explain, fail, failFrom, INPUT_FOLDER, refuse } from "@/lib/server/video-api"

// Seules les images déposées par OpenStudio peuvent être effacées.
const isInput = (url: unknown): url is string => {
  try {
    return typeof url === "string" && new URL(url).pathname.startsWith(`/${INPUT_FOLDER}`)
  } catch {
    return false
  }
}

// Où en est une génération ? Répond { status: "pending" }, une erreur, ou directement le fichier vidéo.
export async function POST(request: Request) {
  const refusal = refuse(request)
  if (refusal) return refusal
  const job = (await request.json().catch(() => null)) as VideoJob | null
  const model = gatewayId(job?.model)
  if (!job?.operation || !model) return fail("Demande illisible.", 400)

  const clean = async () => {
    const inputs = (Array.isArray(job.inputs) ? job.inputs : []).filter(isInput)
    if (inputs.length && process.env.BLOB_READ_WRITE_TOKEN) await del(inputs).catch(() => {})
  }

  try {
    const result = await getVideoStatus(model, {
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
      const file = await fetch(video.url, { signal: request.signal })
      if (!file.ok || !file.body) throw new Error(`téléchargement impossible (${file.status})`)
      await clean()
      return new Response(file.body, { headers: { "content-type": video.mediaType || "video/mp4" } })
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
