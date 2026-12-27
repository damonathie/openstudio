import { auth } from "@clerk/nextjs/server"
import { runs } from "@trigger.dev/sdk"

// Garde-fous communs aux routes de génération vidéo. À n’importer que côté serveur.

export const fail = (message: string, status: number) => Response.json({ error: message }, { status })

// « remplace-moi » est la valeur d’exemple du fichier .env.local.
const filled = (value: string | undefined) => Boolean(value) && value !== "remplace-moi"

// Chaque vidéo est payante : il faut être connecté. Renvoie l’utilisateur, ou le refus à transmettre.
export async function authorize(request: Request): Promise<{ user: string } | { refusal: Response }> {
  const refusal = refuse(request)
  if (refusal) return { refusal }
  const { isAuthenticated, userId } = await auth()
  if (!isAuthenticated)
    return {
      refusal: fail("Connecte-toi pour créer de vraies vidéos. Déjà connecté ? Recharge la page.", 401),
    }
  return { user: userId }
}

// Étiquette posée sur chaque tâche : seul son auteur peut en récupérer la vidéo.
export const ownerTag = (user: string) => `user:${user}`

// Un site publié reste fermé même aux comptes connectés, sauf choix explicite.
function refuse(request: Request): Response | null {
  const site = request.headers.get("sec-fetch-site")
  if (site && site !== "same-origin") return fail("Demande refusée.", 403)
  if (process.env.NODE_ENV === "production" && process.env.OPENSTUDIO_PUBLIC !== "oui") {
    return fail("La génération payante est coupée sur le site publié (voir le README).", 403)
  }
  if (!filled(process.env.TRIGGER_SECRET_KEY)) {
    return fail(
      "Clé manquante : remplis TRIGGER_SECRET_KEY dans le fichier .env.local, puis relance le site.",
      503
    )
  }
  return null
}

// Lit une demande en s’arrêtant dès qu’elle dépasse la taille prévue, même si elle n’annonce pas la vraie.
export async function readJson<T>(request: Request, maxBytes: number): Promise<Partial<T> | null | Response> {
  const tooBig = () => fail("Demande trop lourde.", 413)
  if (Number(request.headers.get("content-length")) > maxBytes) return tooBig()
  if (!request.body) return null
  const chunks: Uint8Array[] = []
  let size = 0
  const reader = request.body.getReader()
  try {
    for (let part = await reader.read(); !part.done; part = await reader.read()) {
      size += part.value.byteLength
      if (size > maxBytes) {
        await reader.cancel()
        return tooBig()
      }
      chunks.push(part.value)
    }
    return JSON.parse(Buffer.concat(chunks).toString("utf8")) as Partial<T> | null
  } catch {
    return null
  }
}

// Une tâche en échec ou jamais démarrée n’a rien coûté : elle ne compte pas.
const SPENDING = [
  "PENDING_VERSION",
  "DELAYED",
  "QUEUED",
  "DEQUEUED",
  "EXECUTING",
  "WAITING",
  "COMPLETED",
  "CANCELED",
  "CRASHED",
  "SYSTEM_FAILURE",
  "TIMED_OUT",
] as const

// Vidéos par personne sur 24 heures glissantes, d’après les tâches déjà lancées. OPENSTUDIO_QUOTA change la limite.
export async function overQuota(user: string): Promise<Response | null> {
  const asked = Number.parseInt(process.env.OPENSTUDIO_QUOTA ?? "", 10)
  const limit = Math.min(asked >= 0 ? asked : 20, 100)
  if (limit > 0) {
    const recent = await runs.list({
      taskIdentifier: "generate-video",
      tag: ownerTag(user),
      from: new Date(Date.now() - 24 * 60 * 60_000),
      status: [...SPENDING],
      // Trigger.dev n’accepte pas les pages trop courtes.
      limit: 100,
    })
    if (recent.data.length < limit) return null
  }
  return fail(`Limite atteinte : ${limit} vidéo${limit > 1 ? "s" : ""} par personne sur 24 heures.`, 429)
}

// Les modèles par Vercel ont besoin de leurs propres clés.
export function missingVercelKey(withImages: boolean): Response | null {
  if (!filled(process.env.AI_GATEWAY_API_KEY) && !process.env.VERCEL_OIDC_TOKEN && !process.env.VERCEL) {
    return fail(
      "Clé manquante : remplis AI_GATEWAY_API_KEY dans le fichier .env.local, puis relance le site.",
      503
    )
  }
  if (withImages && !process.env.BLOB_READ_WRITE_TOKEN) {
    return fail(
      "Pour partir d’une image, ajoute aussi BLOB_READ_WRITE_TOKEN dans .env.local. Sans image, une description suffit.",
      503
    )
  }
  return null
}

export function failFromTrigger(error: unknown) {
  console.error("[trigger.dev]", error)
  const status = error instanceof Error && "status" in error ? error.status : undefined
  if (status === 401 || status === 403) {
    return fail(
      "La clé Trigger.dev est refusée : vérifie TRIGGER_SECRET_KEY dans .env.local et ses accès (voir .env.example).",
      502
    )
  }
  if (status === 404) return fail("Trigger.dev ne connaît plus cette génération.", 422)
  return fail("Trigger.dev ne répond pas : réessaie dans un instant.", 502)
}
