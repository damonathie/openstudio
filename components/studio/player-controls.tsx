"use client"

import { MaximizeIcon, PauseIcon, PlayIcon } from "lucide-react"

import { Slider } from "@/components/ui/slider"

const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`

// Commandes d’un lecteur, posées sur l’image. box : ce qui passe en plein écran.
export function PlayerControls({
  box,
  playing,
  time,
  duration,
  onPlaying,
  onSeek,
}: {
  box: React.RefObject<HTMLElement | null>
  playing: boolean
  time: number
  duration: number
  onPlaying: (playing: boolean) => void
  onSeek: (time: number) => void
}) {
  return (
    <>
      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        className="absolute inset-0"
        onClick={() => onPlaying(!playing)}
      />
      <div className="absolute inset-x-0 bottom-0 flex items-center gap-3 bg-linear-to-t from-black/70 to-transparent px-4 pt-8 pb-3 text-[13px] font-medium text-white">
        <button type="button" aria-label={playing ? "Pause" : "Lire"} onClick={() => onPlaying(!playing)}>
          {playing ? (
            <PauseIcon className="size-4 fill-current" />
          ) : (
            <PlayIcon className="size-4 fill-current" />
          )}
        </button>
        <span id="playback" className="sr-only">
          Position de lecture
        </span>
        <span className="tabular-nums">
          {clock(time)} / {clock(duration)}
        </span>
        <Slider
          value={[time]}
          max={duration}
          step={0.1}
          onValueChange={(value) => onSeek(Number([value].flat()[0]))}
          aria-labelledby="playback"
          className="flex-1 [&_[data-slot=slider-range]]:bg-white [&_[data-slot=slider-track]]:bg-white/30"
        />
        <button
          type="button"
          aria-label="Plein écran"
          onClick={() =>
            document.fullscreenElement ? document.exitFullscreen() : box.current?.requestFullscreen?.()
          }
        >
          <MaximizeIcon className="size-4" />
        </button>
      </div>
    </>
  )
}
