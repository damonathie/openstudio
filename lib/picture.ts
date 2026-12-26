import { notify } from "./notice"

// Une image affichée : un fichier, un cadrage (zoom vers un point, en % de l’image) et des couleurs.
export type Picture = {
  src: string
  ratio: string
  filter?: string
  zoom?: number
  x?: number
  y?: number
}

export const ratioOf = (ratio: string) => {
  const [width, height] = ratio.split(":").map(Number)
  return width / height
}

async function loadImage(src: string) {
  const image = new Image()
  image.src = src
  await image.decode()
  return image
}

// Lit une image et la réduit, pour ne pas remplir le stockage du navigateur.
export async function readImage(file: File | undefined, maxSize = 1280): Promise<string | null> {
  if (!file) return null
  if (!file.type.startsWith("image/")) {
    notify("Choisis un fichier image")
    return null
  }
  const url = URL.createObjectURL(file)
  try {
    const image = await loadImage(url)
    const width = image.naturalWidth || maxSize
    const height = image.naturalHeight || maxSize
    const scale = Math.min(1, maxSize / Math.max(width, height))
    const canvas = document.createElement("canvas")
    canvas.width = Math.round(width * scale)
    canvas.height = Math.round(height * scale)
    canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height)
    return canvas.toDataURL("image/webp", 0.85)
  } catch {
    notify("Cette image ne peut pas être lue : essaie un fichier JPG ou PNG")
    return null
  } finally {
    URL.revokeObjectURL(url)
  }
}

// La première image contenue dans un collage.
export const pastedImage = (data: DataTransfer | null) =>
  [...(data?.files ?? [])].find((file) => file.type.startsWith("image/"))

// Dessine l’image telle qu’elle est affichée, cadrage et couleurs compris.
export async function drawPicture(
  { src, ratio, filter, zoom = 1, x = 50, y = 50 }: Picture,
  size: number
): Promise<HTMLCanvasElement> {
  const image = await loadImage(src)
  const shape = ratioOf(ratio)
  const { naturalWidth, naturalHeight } = image
  const cropWidth = Math.min(naturalWidth, naturalHeight * shape) / zoom
  const cropHeight = cropWidth / shape
  const canvas = document.createElement("canvas")
  canvas.width = Math.round(size * Math.min(1, shape))
  canvas.height = Math.round(size / Math.max(1, shape))
  const context = canvas.getContext("2d")!
  if (filter) context.filter = filter
  context.drawImage(
    image,
    ((naturalWidth - cropWidth) * x) / 100,
    ((naturalHeight - cropHeight) * y) / 100,
    cropWidth,
    cropHeight,
    0,
    0,
    canvas.width,
    canvas.height
  )
  return canvas
}
