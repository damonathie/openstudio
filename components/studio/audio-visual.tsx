import type { AudioMode } from "@/lib/audio"
import { VOICES } from "@/lib/audio"

import { Scene } from "./edit-tool-visual"
import { Waveform } from "./waveform"

const Frame = ({ children }: { children: React.ReactNode }) => (
  <div
    aria-hidden="true"
    className="bg-card flex aspect-video w-full flex-col justify-center gap-3 overflow-hidden rounded-2xl border p-5 text-left sm:gap-4 sm:p-10"
  >
    {children}
  </div>
)

function VoiceTrack({
  voice,
  note,
  className,
}: {
  voice: (typeof VOICES)[number]
  note: string
  className?: string
}) {
  return (
    <div className="flex items-center gap-4 rounded-xl bg-white/5 p-3 sm:p-4">
      <span
        className="size-10 shrink-0 rounded-full sm:size-12"
        style={{ backgroundImage: voice.background }}
      />
      <span className="w-20 shrink-0 text-sm sm:w-24">
        <strong className="block font-semibold">{voice.name}</strong>
        <span className="text-muted-foreground text-xs">{note}</span>
      </span>
      <Waveform seed={5} className={`min-w-0 flex-1 ${className ?? ""}`} />
    </div>
  )
}

const TRACKS = [
  { name: "Vagues", seed: 4, color: "text-[#7cd6e8]", width: "w-full" },
  { name: "Pas", seed: 11, color: "text-primary", width: "w-3/5" },
  { name: "Musique", seed: 19, color: "text-[#f59ac2]", width: "w-full" },
]

const VISUALS: Record<AudioMode, () => React.ReactNode> = {
  speech: () => (
    <Frame>
      <p className="title-caps text-xl leading-snug sm:text-3xl">
        Chaque soir, la <span className="bg-primary text-primary-foreground rounded-md px-2">mer</span>{" "}
        <span className="text-white/35">ramène ceux qui savent l’écouter.</span>
      </p>
      <Waveform seed={3} bars={90} className="text-primary mt-2 w-full sm:h-14" />
    </Frame>
  ),
  voice: () => (
    <Frame>
      <VoiceTrack voice={VOICES[1]} note="Enregistré" className="text-white/45" />
      <VoiceTrack voice={VOICES[2]} note="Résultat" className="text-primary" />
    </Frame>
  ),
  translate: () => (
    <Frame>
      <div className="flex flex-col gap-1 text-sm font-semibold sm:gap-3 sm:text-2xl">
        <span className="self-start rounded-2xl rounded-bl-sm bg-white/8 px-3.5 py-1 sm:px-5 sm:py-2.5">
          Merci
        </span>
        <span
          className="bg-primary text-primary-foreground self-end rounded-2xl rounded-br-sm px-3.5 py-1 sm:px-5 sm:py-2.5"
          lang="wo"
        >
          Jërëjëf
        </span>
        <span
          className="self-start rounded-2xl rounded-bl-sm bg-white/8 px-3.5 py-1 sm:px-5 sm:py-2.5"
          lang="es"
        >
          Gracias
        </span>
        <span
          className="self-end rounded-2xl rounded-br-sm bg-white/8 px-3.5 py-1 sm:px-5 sm:py-2.5"
          lang="ar"
          dir="rtl"
        >
          شكرا
        </span>
      </div>
    </Frame>
  ),
  effects: () => (
    <div
      aria-hidden="true"
      className="bg-card relative flex w-full flex-col gap-2 rounded-2xl border p-3 text-left"
    >
      <svg viewBox="0 60 640 200" className="block w-full rounded-xl">
        <Scene />
      </svg>
      {TRACKS.map((track) => (
        <div key={track.name} className="flex items-center gap-3 rounded-lg bg-white/5 px-3 py-1.5">
          <span className={`w-20 shrink-0 text-[13px] font-medium ${track.color}`}>{track.name}</span>
          <span className="min-w-0 flex-1">
            <Waveform seed={track.seed} bars={80} className={`h-8 ${track.width} ${track.color}`} />
          </span>
        </div>
      ))}
    </div>
  ),
}

export function AudioVisual({ mode }: { mode: AudioMode }) {
  const Visual = VISUALS[mode]
  return <Visual />
}
