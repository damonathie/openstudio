import { colors, shade, type ColorMatrix } from "./clip-shader"
import { EDIT_TOOLS } from "./edit-tools"
import { notify } from "./notice"
import { ratioOf } from "./picture"

// Lecture et transformation d’une vidéo importée, dans le navigateur.
// L’aperçu et l’export dessinent chaque image avec la même fonction, drawEdit : le fichier obtenu est ce qu’on a vu.

export type Clip = { id: string; name: string; duration: number; width: number; height: number }
// framing : la partie gardée par « Recadrer », de 0 (gauche ou haut) à 100.
export type Edit = { tool: string; option: string; framing: number; clip: Clip }

const MAX_MEGABYTES = 200
export const VIDEO_HINT = `MP4 ou WebM, ${MAX_MEGABYTES} Mo au plus`

const toolName = (id: string) => EDIT_TOOLS.find((tool) => tool.id === id)?.name ?? id
export const needsAi = (id: string) => Boolean(EDIT_TOOLS.find((tool) => tool.id === id)?.ai)
export const labelOf = (edit: Edit) =>
  edit.tool === "retouch" ? edit.option : `${toolName(edit.tool)} : ${edit.option}`

// Secondes ajoutées à la fin par « Prolonger ».
export const extraOf = (edit: Edit) => (edit.tool === "extend" ? parseInt(edit.option.slice(1)) : 0)
export const totalOf = (edit: Edit) => edit.clip.duration + extraOf(edit)

const KNOWN_RATIOS = ["16:9", "9:16", "1:1", "4:3", "3:4", "4:5", "5:4", "21:9"]
export function outputRatio({ tool, option, clip }: Edit): string {
  if (tool === "reframe") return option
  const shape = clip.width / clip.height
  return (
    KNOWN_RATIOS.find((ratio) => Math.abs(ratioOf(ratio) / shape - 1) < 0.02) ??
    `${clip.width}:${clip.height}`
  )
}

// La plus grande zone de l’image au format demandé.
function cropOf(edit: Edit) {
  const { width, height } = edit.clip
  if (edit.tool !== "reframe") return { x: 0, y: 0, width, height }
  const shape = ratioOf(edit.option)
  const cropWidth = Math.min(width, height * shape)
  const cropHeight = cropWidth / shape
  return {
    x: ((width - cropWidth) * edit.framing) / 100,
    y: ((height - cropHeight) * edit.framing) / 100,
    width: cropWidth,
    height: cropHeight,
  }
}

// Vrai si le format choisi enlève quelque chose : sinon, il n’y a rien à déplacer.
export function isCropped(edit: Edit) {
  const crop = cropOf(edit)
  return edit.clip.width - crop.width > 2 || edit.clip.height - crop.height > 2
}

export function sizeCanvas(canvas: HTMLCanvasElement, edit: Edit, maxSize: number) {
  const { width, height } = cropOf(edit)
  const scale = Math.min(1, maxSize / Math.max(width, height))
  // Les formats vidéo courants exigent des dimensions paires.
  const even = (value: number) => Math.max(2, Math.round((value * scale) / 2) * 2)
  canvas.width = even(width)
  canvas.height = even(height)
}

type Light = { matrix: ColorMatrix; blend: GlobalCompositeOperation; colors: [string, string] }
const LIGHTS: Record<string, Light> = {
  "Soleil du soir": {
    matrix: colors({ sepia: 0.3, saturate: 1.45, brightness: 1.02 }),
    blend: "soft-light",
    colors: ["rgb(255 150 70 / 0.75)", "rgb(190 60 80 / 0.45)"],
  },
  "Voile de poussière": {
    matrix: colors({ sepia: 0.4, contrast: 0.78, brightness: 1.1 }),
    blend: "source-over",
    colors: ["rgb(233 200 150 / 0.34)", "rgb(214 170 120 / 0.16)"],
  },
  "Ciel couvert": {
    matrix: colors({ saturate: 0.5, contrast: 0.9, brightness: 0.95 }),
    blend: "multiply",
    colors: ["rgb(196 208 222 / 1)", "rgb(222 228 236 / 1)"],
  },
  "Nuit en ville": {
    matrix: colors({ saturate: 0.8, brightness: 0.62, contrast: 1.15 }),
    blend: "multiply",
    colors: ["rgb(70 90 190 / 1)", "rgb(170 120 200 / 1)"],
  },
}

const SHARPNESS: Record<string, { matrix: ColorMatrix; sharpness: number }> = {
  Léger: { matrix: colors({ contrast: 1.04 }), sharpness: 0.3 },
  Marqué: { matrix: colors({ contrast: 1.1 }), sharpness: 0.8 },
}

// Dessine l’image actuelle de la vidéo, modifiée. held : secondes écoulées depuis la fin de la vidéo.
export function drawEdit(canvas: HTMLCanvasElement, video: HTMLVideoElement, edit: Edit, held = 0) {
  const context = canvas.getContext("2d")!
  const { width, height } = canvas
  const crop = cropOf(edit)
  const zoom = 1 + (held ? (0.06 * held) / extraOf(edit) : 0)
  const area = {
    x: crop.x + (crop.width - crop.width / zoom) / 2,
    y: crop.y + (crop.height - crop.height / zoom) / 2,
    width: crop.width / zoom,
    height: crop.height / zoom,
  }
  const light = edit.tool === "relight" ? LIGHTS[edit.option] : undefined
  const correction = light ?? (edit.tool === "enhance" ? SHARPNESS[edit.option] : undefined)
  const corrected = correction && shade(video, area, { width, height }, correction)
  if (corrected) context.drawImage(corrected, 0, 0)
  else context.drawImage(video, area.x, area.y, area.width, area.height, 0, 0, width, height)
  if (light) {
    const gradient = context.createLinearGradient(0, 0, 0, height)
    light.colors.forEach((color, i) => gradient.addColorStop(i, color))
    context.globalCompositeOperation = light.blend
    context.fillStyle = gradient
    context.fillRect(0, 0, width, height)
    context.globalCompositeOperation = "source-over"
  }
}

const once = (video: HTMLVideoElement, event: string) =>
  new Promise<void>((resolve, reject) => {
    video.addEventListener(event, () => resolve(), { once: true })
    video.addEventListener("error", () => reject(new Error("vidéo illisible")), { once: true })
  })

// Ouvre une vidéo hors de la page. close libère le fichier.
export async function openVideo(file: Blob) {
  const video = document.createElement("video")
  const url = URL.createObjectURL(file)
  const close = () => {
    video.pause()
    video.removeAttribute("src")
    video.load()
    URL.revokeObjectURL(url)
  }
  video.playsInline = true
  video.preload = "auto"
  video.src = url
  try {
    await once(video, "loadeddata")
    // Les vidéos enregistrées par un navigateur n’annoncent leur durée qu’une fois parcourues.
    if (!Number.isFinite(video.duration)) {
      video.currentTime = 1e7
      await once(video, "durationchange")
      video.currentTime = 0
      await once(video, "seeked")
    }
  } catch (error) {
    close()
    throw error
  }
  return { video, close }
}

export async function readClip(file: File): Promise<Clip | null> {
  if (file.size > MAX_MEGABYTES * 1024 * 1024) {
    notify(`Fichier trop lourd : ${MAX_MEGABYTES} Mo au maximum`)
    return null
  }
  try {
    const { video, close } = await openVideo(file)
    const { duration, videoWidth: width, videoHeight: height } = video
    close()
    if (!width || !duration) throw new Error("pas d’image")
    const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`
    return { id, name: file.name, duration, width, height }
  } catch {
    notify("Ce navigateur ne peut pas lire cette vidéo : essaie un MP4 classique (H.264)")
    return null
  }
}

// Vignette de la vidéo modifiée, prise peu après le début : la toute première image est souvent noire.
export async function firstFrame(file: Blob, edit: Edit): Promise<string> {
  const { video, close } = await openVideo(file)
  try {
    video.currentTime = Math.min(1, video.duration / 3)
    await once(video, "seeked")
    const canvas = document.createElement("canvas")
    sizeCanvas(canvas, edit, 960)
    drawEdit(canvas, video, edit)
    return canvas.toDataURL("image/webp", 0.8)
  } finally {
    close()
  }
}

// Fait avancer la vidéo puis, avec « Prolonger », tient la dernière image.
// onFrame est appelé à chaque image avec la position et le temps tenu ; onEnd à la toute fin.
export function createPlayback(
  video: HTMLVideoElement,
  extra: number,
  onFrame: (time: number, held: number) => void,
  onEnd: () => void
) {
  let playing = false
  let held = 0
  let last = 0
  let frame = 0
  const paint = () => onFrame(held ? video.duration + held : video.currentTime, held)

  function step(now: number) {
    if (!playing) return
    if (video.ended) {
      held += (now - last) / 1000
      if (held >= extra) {
        held = extra
        playing = false
        paint()
        onEnd()
        return
      }
    }
    last = now
    paint()
    frame = requestAnimationFrame(step)
  }

  video.addEventListener("seeked", paint)

  return {
    async play() {
      if (playing) return
      playing = true
      last = performance.now()
      if (!video.ended) await video.play()
      frame = requestAnimationFrame(step)
    },
    pause() {
      playing = false
      cancelAnimationFrame(frame)
      video.pause()
    },
    seek(time: number) {
      held = Math.max(0, time - video.duration)
      video.currentTime = Math.min(time, video.duration)
      if (playing && !held) void video.play()
    },
    paint,
    destroy() {
      this.pause()
      video.removeEventListener("seeked", paint)
    },
  }
}
