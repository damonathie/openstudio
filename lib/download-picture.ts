import { saveFile } from "./download"
import { notify } from "./notice"
import { drawPicture, type Picture } from "./picture"

// Enregistre l’image au format PNG, telle qu’elle est affichée.
export async function downloadPicture(picture: Picture, title: string) {
  try {
    const canvas = await drawPicture(picture, 1920)
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"))
    if (!blob) throw new Error("image vide")
    saveFile(blob, title, "png")
    notify("Image téléchargée")
  } catch {
    notify("Cette image ne peut pas être téléchargée")
  }
}
