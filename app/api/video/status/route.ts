import { runs } from "@trigger.dev/sdk"

import { seedanceModel, type VideoJob } from "@/lib/seedance"
import { vercelFile } from "@/lib/server/vercel"
import { authorize, fail, failFromTrigger, ownerTag, readJson } from "@/lib/server/video-api"
import type { generateVideo } from "@/src/trigger/generate-video"

type Output = NonNullable<Awaited<ReturnType<typeof runs.retrieve<typeof generateVideo>>>["output"]>

// 422 : la réponse est définitive, inutile de redemander.
const over = (message: string) => fail(message, 422)

async function sendVideo({ url, model, operation }: Output, signal: AbortSignal) {
  const headers = { "content-type": "video/mp4" }
  if (!url) {
    const file = await vercelFile(seedanceModel(model)!.id, operation)
    return file ? new Response(file, { headers }) : over("Seedance n’a renvoyé aucune vidéo.")
  }
  const file = await fetch(url, { signal })
  if ([403, 404, 410].includes(file.status)) {
    return over("Le lien de cette vidéo a expiré : retrouve-la dans ton compte chez le fournisseur.")
  }
  if (!file.ok || !file.body) return fail("Le téléchargement de la vidéo a échoué.", 502)
  return new Response(file.body, { headers })
}

// Où en est la tâche ? Répond { status: "pending" }, une erreur, ou directement le fichier vidéo.
export async function POST(request: Request) {
  const access = await authorize(request)
  if ("refusal" in access) return access.refusal
  const job = await readJson<VideoJob>(request, 10_000)
  if (job instanceof Response) return job
  if (!job?.run) {
    return over("Cette vidéo a été lancée avant le passage à Trigger.dev : retrouve-la chez le fournisseur.")
  }
  if (!/^run_\w+$/.test(job.run)) return fail("Demande illisible.", 400)

  try {
    const run = await runs.retrieve<typeof generateVideo>(job.run)
    if (run.taskIdentifier !== "generate-video") return fail("Demande illisible.", 400)
    if (!run.tags.includes(ownerTag(access.user))) {
      // Pas définitif : l’auteur peut revenir avec son propre compte.
      return fail("Cette vidéo appartient à un autre compte.", 403)
    }
    switch (run.status) {
      case "COMPLETED":
        return run.output
          ? await sendVideo(run.output, request.signal)
          : over("Le résultat de cette vidéo n’est plus disponible.")
      case "EXPIRED":
        return over(
          "La tâche n’a pas démarré à temps, rien n’a été facturé. Lance npx trigger.dev@latest dev dans un second terminal, puis recommence."
        )
      case "FAILED":
        // Seules nos propres explications sont montrées ; le reste se lit dans Trigger.dev.
        return over(
          run.error?.name === "VideoError" && run.error.message
            ? run.error.message
            : "La génération a échoué. Le détail est dans ton tableau de bord Trigger.dev."
        )
      case "CANCELED":
      case "CRASHED":
      case "SYSTEM_FAILURE":
      case "TIMED_OUT":
        return over("La tâche a été interrompue : la vidéo est peut-être prête chez le fournisseur.")
      default:
        return Response.json({
          status: "pending",
          waiting: ["QUEUED", "PENDING_VERSION", "DELAYED"].includes(run.status),
        })
    }
  } catch (error) {
    return failFromTrigger(error)
  }
}
