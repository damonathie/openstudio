// Numéro de la demande en cours. Si la réponse se perd (coupure, page rechargée), refaire la même demande reprend ce
// numéro : le serveur retrouve la vidéo déjà lancée au lieu d’en payer une seconde.
const KEY = "openstudio-demande"
const VALID_FOR = 60 * 60_000

type Pending = { id: string; content: string; at: number }

async function digest(text: string) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text))
  return Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, "0")).join("")
}

export async function requestIdFor(request: unknown): Promise<string | undefined> {
  try {
    const content = await digest(JSON.stringify(request))
    const saved = JSON.parse(sessionStorage.getItem(KEY) ?? "null") as Pending | null
    if (saved?.content === content && Date.now() - saved.at < VALID_FOR) return saved.id
    const id = crypto.randomUUID()
    sessionStorage.setItem(KEY, JSON.stringify({ id, content, at: Date.now() } satisfies Pending))
    return id
  } catch {
    // Stockage refusé ou site sans HTTPS : la demande part sans numéro.
    return undefined
  }
}

// À appeler dès que l’issue est certaine : la prochaine demande, même identique, est une nouvelle vidéo.
export function closeRequest() {
  try {
    sessionStorage.removeItem(KEY)
  } catch {}
}
