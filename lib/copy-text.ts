import { notify } from "./notice"

export async function copyText(text: string, done: string) {
  try {
    await navigator.clipboard.writeText(text)
    notify(done)
  } catch {
    notify("Copie refusée par le navigateur : sélectionne le texte")
  }
}
