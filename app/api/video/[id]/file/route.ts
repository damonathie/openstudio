import { getFile } from "@/lib/server/storage"
import { authorize, fail, failFromDatabase, isUuid } from "@/lib/server/video-api"
import { findVideo } from "@/lib/server/videos"

// Le fichier d’une vidéo du compte. Le stockage est privé : il n’a pas d’adresse publique, donc rien qui expire.
export async function GET(request: Request, { params }: RouteContext<"/api/video/[id]/file">) {
  const access = await authorize(request)
  if ("refusal" in access) return access.refusal
  const { id } = await params
  try {
    const video = isUuid(id) ? await findVideo(id) : undefined
    if (video?.user !== access.user || !video.fileKey) return fail("Vidéo introuvable.", 404)
    const file = await getFile(video.fileKey, request.signal)
    if (!file?.body) return fail("Le fichier de cette vidéo n’est plus dans le stockage.", 404)
    const headers = new Headers({ "content-type": "video/mp4", "cache-control": "private, no-store" })
    const size = file.headers.get("content-length")
    if (size) headers.set("content-length", size)
    return new Response(file.body, { headers })
  } catch (error) {
    return failFromDatabase(error)
  }
}
