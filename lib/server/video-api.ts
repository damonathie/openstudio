import { RetryError } from "ai"

// Outils communs aux routes de génération vidéo. À n’importer que côté serveur.

// Dossier des images de départ dans Vercel Blob.
export const INPUT_FOLDER = "openstudio/images-de-depart/"

export const fail = (message: string, status: number) => Response.json({ error: message }, { status })

// Joindre Vercel demande une clé.
// « remplace-moi » est la valeur d’exemple du fichier .env.local.
const key = process.env.AI_GATEWAY_API_KEY
const hasKey = Boolean(key) && key !== "remplace-moi"

// Chaque vidéo est payante : la route n’est ouverte à personne d’autre par défaut.
export function refuse(request: Request): Response | null {
  const site = request.headers.get("sec-fetch-site")
  if (site && site !== "same-origin") return fail("Demande refusée.", 403)
  if (process.env.NODE_ENV === "production" && process.env.OPENSTUDIO_PUBLIC !== "oui") {
    return fail(
      "La génération payante est coupée sur le site publié : protège d’abord l’accès (voir le README).",
      403
    )
  }
  return null
}

export function missingKey(): Response | null {
  if (!hasKey && !process.env.VERCEL_OIDC_TOKEN && !process.env.VERCEL) {
    return fail(
      "Clé manquante : remplis AI_GATEWAY_API_KEY dans le fichier .env.local, puis relance le site.",
      503
    )
  }
  return null
}

// Traduit les refus du fournisseur en phrases utiles. Le détail reste dans le terminal.
export function explain(message: string, status?: number) {
  if (/real person/i.test(message)) return "Seedance refuse les images où l’on reconnaît une vraie personne."
  if (/sensitive|policy|moderation|copyright/i.test(message)) {
    return "Seedance a refusé cette demande : reformule la description ou change d’image."
  }
  if (status === 401) return "La clé AI Gateway est refusée : vérifie-la dans .env.local."
  if (/add a credit card/i.test(message)) {
    return "Vercel demande une carte bancaire : ajoute-la et achète du crédit, ou choisis un modèle « · Higgsfield »."
  }
  if (status === 402 || /insufficient|credit|payment|billing/i.test(message)) {
    return "Crédit insuffisant sur Vercel AI Gateway : recharge ton compte pour générer des vidéos."
  }
  if (status === 429) return "Trop de demandes à la fois : attends une minute."
  return "La génération a échoué chez Seedance. Réessaie dans un instant."
}

export function failFrom(error: unknown) {
  console.error("[vidéo]", error)
  // Après plusieurs essais, l’AI SDK enveloppe la dernière erreur.
  const cause = RetryError.isInstance(error) ? error.lastError : error
  const message = cause instanceof Error ? cause.message : String(cause)
  const code = cause instanceof Error && "statusCode" in cause ? cause.statusCode : undefined
  const status = typeof code === "number" ? code : undefined
  return fail(explain(message, status), status && status >= 400 && status < 500 ? status : 502)
}
