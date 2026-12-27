import { auth } from "@clerk/nextjs/server"

import { missingStorage } from "./storage"

// Garde-fous communs aux routes de génération vidéo. À n’importer que côté serveur.

export const fail = (message: string, status: number) => Response.json({ error: message }, { status })

// « remplace-moi » est la valeur d’exemple du fichier .env.local.
const filled = (value: string | undefined) => Boolean(value) && value !== "remplace-moi"

// Il faut être connecté, et chacun ne voit que ses vidéos. Renvoie l’utilisateur, ou le refus à transmettre.
export async function authorize(request: Request): Promise<{ user: string } | { refusal: Response }> {
  const site = request.headers.get("sec-fetch-site")
  if (site && site !== "same-origin") return { refusal: fail("Demande refusée.", 403) }
  const { isAuthenticated, userId } = await auth()
  if (!isAuthenticated)
    return {
      refusal: fail("Connecte-toi à ton compte. Déjà connecté ? Recharge la page.", 401),
    }
  const missing = [process.env.DATABASE_URL ? [] : "DATABASE_URL", missingStorage()].flat()
  if (missing.length) {
    return { refusal: fail(`Réglages manquants : ${missing.join(", ")}. Lance npm run env:railway.`, 503) }
  }
  return { user: userId }
}

// Relire ses vidéos ne coûte rien ; en créer, si. Un site publié reste fermé aux créations, sauf choix explicite.
export function closedToCreation(): Response | null {
  if (process.env.NODE_ENV === "production" && process.env.OPENSTUDIO_PUBLIC !== "oui") {
    return fail("La génération payante est coupée sur le site publié (voir le README).", 403)
  }
  if (!canReachTrigger()) {
    return fail(
      "Clé manquante : remplis TRIGGER_SECRET_KEY dans le fichier .env.local, puis relance le site.",
      503
    )
  }
  return null
}

export const canReachTrigger = () => filled(process.env.TRIGGER_SECRET_KEY)

export function failFromDatabase(error: unknown) {
  console.error("[videos]", error)
  return fail("Tes vidéos sont momentanément inaccessibles : réessaie dans un instant.", 502)
}

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i
export const isUuid = (value: unknown): value is string => typeof value === "string" && UUID.test(value)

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

// Vidéos par personne sur 24 heures glissantes. OPENSTUDIO_QUOTA change la limite.
export function dailyLimit() {
  const asked = Number.parseInt(process.env.OPENSTUDIO_QUOTA ?? "", 10)
  return Math.min(asked >= 0 ? asked : 20, 100)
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
  return fail("Trigger.dev ne répond pas : réessaie dans un instant.", 502)
}
