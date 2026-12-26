"use client"

import { useEffect, useEffectEvent, useRef, useState } from "react"

import {
  createPlayback,
  drawEdit,
  extraOf,
  openVideo,
  outputRatio,
  sizeCanvas,
  totalOf,
  type Edit,
} from "@/lib/clip"
import { useClipExport } from "@/lib/clip-export"
import { ratioOf } from "@/lib/picture"
import { cn } from "@/lib/utils"
import { getClipFile } from "@/lib/video-store"

import { PlayerControls } from "./player-controls"

// Lecteur d’une vidéo importée, modification comprise. Un changement de réglage se voit aussitôt.
export function ClipPlayer({ edit, className }: { edit: Edit; className?: string }) {
  const box = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const playback = useRef<ReturnType<typeof createPlayback> | null>(null)
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading")
  const exporting = useClipExport().id !== ""
  const extra = extraOf(edit)

  const draw = useEffectEvent((video: HTMLVideoElement, position: number, held: number) => {
    if (canvas.current) drawEdit(canvas.current, video, edit, held)
    setTime(position)
  })

  const { id } = edit.clip
  useEffect(() => {
    let closed = false
    let release = () => {}
    const load = async () => {
      const file = getClipFile(id)
      if (!file) return setState("failed")
      try {
        const { video, close } = await openVideo(file)
        if (closed) return close()
        const player = createPlayback(
          video,
          extra,
          (position, held) => draw(video, position, held),
          () => {
            setPlaying(false)
            player.seek(0)
          }
        )
        release = () => {
          player.destroy()
          close()
        }
        playback.current = player
        setState("ready")
        player.paint()
      } catch {
        if (!closed) setState("failed")
      }
    }
    void load()
    return () => {
      closed = true
      release()
      playback.current = null
      setPlaying(false)
      setTime(0)
    }
  }, [id, extra])

  // Le format, le cadrage ou l’effet a changé : on redessine, même à l’arrêt.
  const { tool, option, framing } = edit
  const resize = useEffectEvent(() => {
    if (canvas.current) sizeCanvas(canvas.current, edit, 1280)
    playback.current?.paint()
  })
  useEffect(() => resize(), [tool, option, framing, state])

  // L’export a besoin de toute la puissance de l’ordinateur.
  const running = playing && !exporting
  useEffect(() => {
    if (running) playback.current?.play().catch(() => setPlaying(false))
    else playback.current?.pause()
  }, [running])

  const ratio = ratioOf(outputRatio(edit))
  return (
    <div
      ref={box}
      className={cn(
        "relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-xl bg-black",
        className
      )}
    >
      <canvas
        ref={canvas}
        role="img"
        aria-label={`Aperçu de ${edit.clip.name}`}
        className={cn("max-h-full max-w-full", ratio > 16 / 9 ? "w-full" : "h-full")}
        style={{ aspectRatio: ratio }}
      />
      {state === "ready" ? (
        <PlayerControls
          box={box}
          playing={running}
          time={time}
          duration={totalOf(edit)}
          onPlaying={setPlaying}
          onSeek={(next) => playback.current?.seek(next)}
        />
      ) : (
        <p role="status" className="text-muted-foreground absolute inset-0 grid place-items-center text-sm">
          {state === "loading"
            ? "Ouverture de la vidéo…"
            : "Cette vidéo n’est plus lisible : importe-la à nouveau."}
        </p>
      )}
    </div>
  )
}
