"use client"

import { useSyncExternalStore } from "react"

import { PACES, voiceById } from "./audio"
import { renderAudio } from "./audio-engine"
import { getSourceFile, summaryOf, titleOf, type AudioItem } from "./audio-store"
import { saveFile } from "./download"
import { notify } from "./notice"

// Lecture d’une création à la fois. progress va de 0 à 1.
type Playing = { id: string; progress: number }

const IDLE: Playing = { id: "", progress: 0 }
let playing = IDLE
const listeners = new Set<() => void>()
let halt = () => {}

function set(next: Playing) {
  playing = next
  listeners.forEach((listener) => listener())
}

export const usePlaying = () =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    () => playing,
    () => IDLE
  )

export function stop() {
  halt()
  halt = () => {}
  if (playing !== IDLE) set(IDLE)
}

const FEMALE =
  /hortense|julie|denise|eloise|vivienne|am[ée]lie|audrey|aurelie|marie|virginie|caroline|c[ée]line/i
const MALE = /paul|thomas|henri|claude|nicolas|remy|r[ée]my|jean|guillaume|daniel|jacques/i

// Certains navigateurs ne donnent la liste des voix qu’après un moment.
async function frenchVoices(): Promise<SpeechSynthesisVoice[]> {
  const french = () => speechSynthesis.getVoices().filter((voice) => /^fr/i.test(voice.lang))
  for (let i = 0; i < 10 && !french().length; i++) await new Promise((resolve) => setTimeout(resolve, 100))
  return french()
}

async function speak(item: AudioItem) {
  let stopped = false
  halt = () => {
    stopped = true
    speechSynthesis.cancel()
  }
  const available = await frenchVoices()
  if (stopped) return
  if (!available.length) {
    stop()
    notify("Aucune voix française dans ce navigateur : essaie Chrome ou Edge")
    return
  }
  const style = voiceById(item.voice)
  const suited = available.find((voice) => (style.gender === "male" ? MALE : FEMALE).test(voice.name))
  // Phrase par phrase : certaines voix s’arrêtent au milieu d’un texte long.
  const sentences = item.text.match(/[^.!?…\n]+[.!?…\n]*/g) ?? [item.text]
  let spoken = 0
  sentences.forEach((sentence, i) => {
    const before = spoken
    spoken += sentence.length
    const speech = new SpeechSynthesisUtterance(sentence)
    speech.voice = suited ?? available[0]
    speech.lang = speech.voice.lang
    speech.pitch = style.pitch
    speech.rate = style.rate * PACES[item.pace]
    const advance = (letters: number) => {
      if (!stopped) set({ id: item.id, progress: letters / item.text.length })
    }
    speech.onboundary = (event) => advance(before + event.charIndex)
    speech.onend = () => {
      advance(before + sentence.length)
      if (!stopped && i === sentences.length - 1) stop()
    }
    speech.onerror = () => {
      if (stopped) return
      stop()
      notify("La lecture a échoué : réessaie")
    }
    speechSynthesis.speak(speech)
  })
}

// Le dernier son fabriqué, pour ne pas le refaire à chaque écoute.
let latest: { id: string; file: Promise<Blob> } | undefined
function fileOf(item: AudioItem) {
  if (latest?.id !== item.id) {
    const file = renderAudio(item, item.source ? getSourceFile(item.source.id) : undefined)
    latest = { id: item.id, file }
    file.catch(() => (latest = undefined))
  }
  return latest!.file
}

async function playFile(item: AudioItem) {
  const audio = new Audio()
  let url = ""
  let stopped = false
  let ticker: ReturnType<typeof setInterval> | undefined
  halt = () => {
    stopped = true
    clearInterval(ticker)
    audio.pause()
    URL.revokeObjectURL(url)
  }
  try {
    const file = await fileOf(item)
    if (stopped) return
    url = URL.createObjectURL(file)
    audio.src = url
    audio.onended = stop
    await audio.play()
    if (stopped) return
    if (item.mode === "translate") notify("Démonstration : tu entends le son d’origine, sans traduction")
    ticker = setInterval(
      () => set({ id: item.id, progress: audio.duration ? audio.currentTime / audio.duration : 0 }),
      100
    )
  } catch {
    if (stopped) return
    stop()
    notify("Ce son ne peut pas être lu")
  }
}

export function togglePlay(item: AudioItem) {
  const same = playing.id === item.id
  stop()
  if (same) return
  if (item.mode === "speech" && typeof speechSynthesis === "undefined") {
    notify("Ce navigateur ne sait pas lire un texte à voix haute")
    return
  }
  set({ id: item.id, progress: 0 })
  void (item.mode === "speech" ? speak(item) : playFile(item))
}

export async function downloadAudio(item: AudioItem) {
  if (item.mode === "speech")
    return notify("Le navigateur lit ce texte sans pouvoir l’enregistrer : il faudra un moteur vocal")
  if (item.mode === "translate")
    return notify("Démonstration : le doublage attend un vrai service de traduction")
  try {
    saveFile(
      await fileOf(item),
      item.mode === "voice" ? `${titleOf(item)} ${summaryOf(item)}` : titleOf(item),
      "wav"
    )
    notify("Son téléchargé")
  } catch {
    notify("Ce son ne peut pas être téléchargé")
  }
}

// Sans cela, le navigateur continuerait à parler après la fermeture de la page.
if (typeof window !== "undefined") window.addEventListener("pagehide", stop)
