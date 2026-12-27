import type { useVideoStore } from "./video-store"

type Form = Parameters<Parameters<typeof useVideoStore>[0]>[0]["form"]

// Vidéo demandée avant la connexion, à lancer au retour. Gardée dans l’onglet (sessionStorage) : elle survit au détour
// par Google, mais pas à la fermeture. Jamais dans l’adresse : un lien partagé déclencherait une vidéo payante.
const KEY = "openstudio-lancement"
const VALID_FOR = 10 * 60_000

// Ce qui décide du résultat et du prix ; pour les images, leur taille suffit à repérer un changement.
const summary = ({ start, end, ...form }: Form) => JSON.stringify([form, start.length, end.length])

export function rememberLaunch(form: Form) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ form: summary(form), at: Date.now() }))
  } catch {
    // Stockage refusé : il faudra cliquer de nouveau sur « Générer ».
  }
}

export function forgetLaunch() {
  try {
    sessionStorage.removeItem(KEY)
  } catch {}
}

// Vrai une seule fois, et seulement si la demande est récente et n’a pas changé depuis.
export function takeLaunch(form: Form): boolean {
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY) ?? "null") as { form: string; at: number } | null
    forgetLaunch()
    return saved !== null && saved.form === summary(form) && Date.now() - saved.at < VALID_FOR
  } catch {
    return false
  }
}
