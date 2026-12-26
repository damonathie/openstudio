import { CopyIcon, DownloadIcon, EllipsisIcon, HeartIcon, ListFilterIcon, PlayIcon } from "lucide-react"

import { AudioPanel } from "@/components/studio/audio-panel"
import { StageToolbar } from "@/components/studio/stage-toolbar"
import { Waveform } from "@/components/studio/waveform"
import { Workspace } from "@/components/studio/workspace"
import { Button } from "@/components/ui/button"
import { RECORDINGS, VOICES } from "@/lib/audio"

export const metadata = { title: "Historique audio" }

const ACTIONS = [
  { label: "Ajouter aux favoris", icon: HeartIcon },
  { label: "Copier le texte", icon: CopyIcon },
  { label: "Télécharger", icon: DownloadIcon },
  { label: "Plus d’options", icon: EllipsisIcon },
]

export default function AudioHistoryPage() {
  return (
    <Workspace stageFirst panel={<AudioPanel mode="speech" />}>
      <h1 className="sr-only">Historique audio</h1>
      <StageToolbar active="history" historyHref="/audio/history" howHref="/audio">
        <Button variant="secondary" className="px-3">
          <ListFilterIcon />
          Filtres
        </Button>
      </StageToolbar>
      <div className="flex flex-col gap-6">
        {RECORDINGS.map(({ day, items }) => (
          <section key={day} aria-label={day}>
            <h2 className="mb-2 text-sm font-semibold">{day}</h2>
            <ul className="flex flex-col gap-2">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="bg-card flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border p-3"
                >
                  <button
                    type="button"
                    aria-label={`Écouter : ${item.text}`}
                    style={{ backgroundImage: VOICES.find((voice) => voice.id === item.voice)?.background }}
                    className="focus-visible:ring-ring grid size-12 shrink-0 place-items-center rounded-lg text-black outline-none focus-visible:ring-3"
                  >
                    <PlayIcon className="size-5 fill-current" />
                  </button>
                  <div className="min-w-0 flex-1">
                    <strong className="block text-sm font-semibold">{item.title}</strong>
                    <span className="text-muted-foreground block truncate text-[13px]">{item.text}</span>
                  </div>
                  <Waveform
                    seed={item.seed}
                    className="order-last w-full text-white/45 md:order-none md:w-56"
                  />
                  <div className="flex">
                    {ACTIONS.map(({ label, icon: Icon }) => (
                      <Button key={label} variant="ghost" size="icon-lg" aria-label={label}>
                        <Icon />
                      </Button>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </Workspace>
  )
}
