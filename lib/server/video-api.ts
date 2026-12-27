import { auth } from "@clerk/nextjs/server"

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

// Sans quota par personne, un site publié reste fermé même aux comptes connectés, sauf choix explicite.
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
    return fail("La clé Trigger.dev est refusée : vérifie TRIGGER_SECRET_KEY dans .env.local.", 502)
  }
  if (status === 404) return fail("Trigger.dev ne connaît plus cette génération.", 422)
  return fail("Trigger.dev ne répond pas : réessaie dans un instant.", 502)
}
