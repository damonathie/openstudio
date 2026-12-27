import { deleteFile } from "@/lib/server/storage"
import { authorize, fail, failFromDatabase, isUuid, readJson } from "@/lib/server/video-api"
import { findVideo, removeVideo, setFavorite } from "@/lib/server/videos"

const unknown = () => fail("Cette vidéo n’est pas dans ton compte.", 404)

export async function PATCH(request: Request, { params }: RouteContext<"/api/video/[id]">) {
  const access = await authorize(request)
  if ("refusal" in access) return access.refusal
  const { id } = await params
  const body = await readJson<{ favorite: boolean }>(request, 1000)
  if (body instanceof Response) return body
  if (typeof body?.favorite !== "boolean") return fail("Demande illisible.", 400)
  try {
    if (!isUuid(id) || !(await setFavorite(access.user, id, body.favorite))) return unknown()
    return Response.json({})
  } catch (error) {
    return failFromDatabase(error)
  }
}

export async function DELETE(request: Request, { params }: RouteContext<"/api/video/[id]">) {
  const access = await authorize(request)
  if ("refusal" in access) return access.refusal
  const { id } = await params
  try {
    const video = isUuid(id) ? await findVideo(id) : undefined
    if (video?.user !== access.user) return unknown()
    // Le fichier d’abord : si le stockage refuse, la vidéo reste visible et peut être supprimée de nouveau.
    if (video.fileKey) await deleteFile(video.fileKey)
    await removeVideo(access.user, id)
    return Response.json({})
  } catch (error) {
    return failFromDatabase(error)
  }
}
