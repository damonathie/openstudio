"use client"

import { useEffect, useRef, useState } from "react"

import type { Video } from "@/lib/video-store"

import { PlayerControls } from "./player-controls"
import { VideoFrame } from "./video-frame"

// Lecteur de la vidéo simulée : le temps avance et l’image suit le mouvement de l’effet.
export function VideoPlayer({ video }: { video: Video }) {
  const box = useRef<HTMLDivElement>(null)
  const [playing, setPlaying] = useState(true)
  const [time, setTime] = useState(0)

  useEffect(() => {
    if (!playing) return
    let frame = 0
    let last = performance.now()
    const step = (now: number) => {
      const elapsed = (now - last) / 1000
      last = now
      setTime((current) => (current + elapsed) % video.duration)
      frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [playing, video.duration])

  return (
    <div
      ref={box}
      className="w-full [&:fullscreen]:grid [&:fullscreen]:place-items-center [&:fullscreen]:bg-black"
    >
      <VideoFrame video={video} progress={Math.max(0.0001, time / video.duration)} className="w-full">
        <PlayerControls
          box={box}
          playing={playing}
          time={time}
          duration={video.duration}
          onPlaying={setPlaying}
          onSeek={(next) => setTime(Math.min(video.duration - 0.01, next))}
        />
      </VideoFrame>
    </div>
  )
}
