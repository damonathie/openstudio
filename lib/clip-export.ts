"use client"

import { useSyncExternalStore } from "react"

import { createPlayback, drawEdit, extraOf, needsAi, openVideo, sizeCanvas, totalOf, type Edit } from "./clip"
import { saveFile } from "./download"
import { notify } from "./notice"
import { getClipFile, type Video } from "./video-store"

// Export d’une vidéo modifiée : elle est rejouée et enregistrée en temps réel, une à la fois.
type Export = { id: string; progress: number }

const IDLE: Export = { id: "", progress: 0 }
let current = IDLE
let cancel = () => {}
const listeners = new Set<() => void>()

function set(next: Export) {
  current = next
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const useClipExport = () =>
  useSyncExternalStore(
    subscribe,
    () => current,
    () => IDLE
  )

// Le MP4 passe partout ; les navigateurs qui ne savent pas l’écrire font du WebM.
const FORMATS = [
  "video/mp4;codecs=avc1.640028,mp4a.40.2",
  "video/mp4;codecs=avc1.42E01F,mp4a.40.2",
  "video/mp4;codecs=avc1.640028,opus",
  "video/webm;codecs=vp9,opus",
  "video/webm",
]

// En dessous, la vidéo obtenue paraît saccadée.
const MIN_FRAMES_PER_SECOND = 15

async function record(
  file: Blob,
  edit: Edit,
  onProgress: (progress: number) => void
): Promise<{ file: Blob; smooth: boolean } | null> {
  const mimeType = FORMATS.find((format) => MediaRecorder.isTypeSupported(format))
  const { video, close } = await openVideo(file)
  const canvas = document.createElement("canvas")
  sizeCanvas(canvas, edit, 1920)
  drawEdit(canvas, video, edit)

  // Le son passe dans l’enregistrement, pas dans les haut-parleurs.
  const audio = new AudioContext()
  const sound = audio.createMediaStreamDestination()
  audio.createMediaElementSource(video).connect(sound)
  await audio.resume()

  const stream = canvas.captureStream(30)
  sound.stream.getAudioTracks().forEach((track) => stream.addTrack(track))
  const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 10_000_000 })
  const chunks: Blob[] = []
  recorder.ondataavailable = (event) => chunks.push(event.data)

  let cancelled = false
  let frames = 0
  const total = totalOf(edit)
  try {
    await new Promise<void>((resolve, reject) => {
      const playback = createPlayback(
        video,
        extraOf(edit),
        (time, held) => {
          drawEdit(canvas, video, edit, held)
          frames++
          onProgress(Math.min(99, Math.floor((time / total) * 100)))
        },
        () => finish()
      )
      // Un onglet caché n’affiche plus d’images : on attend son retour.
      const onVisibility = () => {
        if (document.hidden) {
          playback.pause()
          recorder.pause()
        } else {
          recorder.resume()
          playback.play().catch(reject)
        }
      }
      const finish = () => {
        document.removeEventListener("visibilitychange", onVisibility)
        playback.destroy()
        recorder.stop()
      }
      cancel = () => {
        cancelled = true
        finish()
      }
      recorder.onstop = () => resolve()
      recorder.onerror = () => reject(new Error("enregistrement interrompu"))
      document.addEventListener("visibilitychange", onVisibility)
      recorder.start(1000)
      playback.play().catch(reject)
    })
  } finally {
    cancel = () => {}
    stream.getTracks().forEach((track) => track.stop())
    close()
    void audio.close()
  }
  if (cancelled) return null
  return {
    file: new Blob(chunks, { type: recorder.mimeType }),
    smooth: frames / total >= MIN_FRAMES_PER_SECOND,
  }
}

export async function downloadVideo(video: Video) {
  const { edit, clip } = video
  if (current.id === video.id) return cancel()
  if (clip) {
    // Vidéo de Seedance : le fichier est déjà là.
    const original = getClipFile(clip.id)
    if (!original) return notify("Le fichier de cette vidéo est introuvable")
    saveFile(original, video.prompt || "seedance", "mp4")
    return notify("Vidéo téléchargée")
  }
  if (!edit) return notify("Démonstration : le téléchargement attend un vrai moteur vidéo")
  if (needsAi(edit.tool))
    return notify("Démonstration : cet outil attend un moteur d’IA, la vidéo est inchangée")
  if (current.id) return notify("Une vidéo est déjà en préparation")
  const file = getClipFile(edit.clip.id)
  if (!file || typeof MediaRecorder === "undefined")
    return notify("Cette vidéo ne peut pas être préparée ici")
  set({ id: video.id, progress: 0 })
  notify("Préparation de ta vidéo : garde cet onglet ouvert")
  try {
    const result = await record(file, edit, (progress) => {
      if (progress !== current.progress) set({ id: video.id, progress })
    })
    if (result) {
      saveFile(
        result.file,
        `${video.prompt} ${edit.clip.name.replace(/\.\w+$/, "")}`,
        result.file.type.includes("mp4") ? "mp4" : "webm"
      )
      notify(
        result.smooth
          ? "Vidéo téléchargée"
          : "Vidéo téléchargée, mais ton ordinateur a peiné : elle peut saccader"
      )
    } else notify("Téléchargement annulé")
  } catch {
    notify("Cette vidéo ne peut pas être préparée")
  } finally {
    set(IDLE)
  }
}
