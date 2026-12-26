import {
  AtSignIcon,
  ChevronRightIcon,
  ClockIcon,
  GemIcon,
  ImageIcon,
  PencilIcon,
  RectangleHorizontalIcon,
  SparklesIcon,
  Volume2Icon,
} from "lucide-react"

import { LinkButton } from "@/components/studio/link-button"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { GRADIENTS } from "@/lib/studio"

import { GenerateButton } from "./generate-button"
import { PanelTabs, VIDEO_TABS } from "./panel-tabs"
import { PanelCard } from "./workspace"

function FrameSlot({ label }: { label: string }) {
  return (
    <button
      type="button"
      className="focus-visible:ring-ring/60 relative flex h-26 flex-1 flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-white/12 bg-white/[0.025] pt-2 text-[13px] outline-none hover:bg-white/5 focus-visible:ring-3"
    >
      <span className="text-muted-foreground absolute top-1.5 right-2 text-[11px]">Facultatif</span>
      <span className="grid size-8 place-items-center rounded-lg bg-white/7">
        <ImageIcon className="size-4" />
      </span>
      {label}
    </button>
  )
}

const SETTINGS = [
  { label: "Durée", value: "8 s", icon: ClockIcon },
  { label: "Format", value: "16:9", icon: RectangleHorizontalIcon },
  { label: "Résolution", value: "1080p", icon: GemIcon },
]

export function CreateVideoPanel({ prompt }: { prompt?: string }) {
  return (
    <>
      <PanelTabs label="Modes vidéo" tabs={VIDEO_TABS} active="create" />

      <section
        aria-label="Effet"
        style={{ backgroundImage: GRADIENTS.general }}
        className="relative flex h-29 shrink-0 flex-col justify-end rounded-xl border bg-origin-border p-3.5"
      >
        <LinkButton
          href="/video/presets"
          variant="overlay"
          size="sm"
          className="absolute top-2.5 right-2.5 font-semibold"
        >
          <PencilIcon />
          Changer
        </LinkButton>
        <strong className="title-caps text-primary text-[17px] leading-tight">Général</strong>
        <span className="text-[13px] text-white/85">Aurora 2.0</span>
      </section>

      <PanelCard className="flex gap-2 p-2" aria-label="Images de début et de fin">
        <FrameSlot label="Image de début" />
        <FrameSlot label="Image de fin" />
      </PanelCard>

      <PanelCard>
        <label htmlFor="prompt" className="text-muted-foreground text-[13px]">
          Description
        </label>
        <Textarea
          id="prompt"
          key={prompt}
          defaultValue={prompt}
          placeholder="Décris ta vidéo, par exemple « une femme marche dans une ville éclairée au néon ». Ajoute des éléments avec @"
          className="mt-1 mb-2 min-h-22 resize-none rounded-none border-0 bg-transparent p-0 leading-normal focus-visible:ring-0 md:text-sm"
        />
        <div className="flex flex-wrap gap-1.5">
          <Button variant="secondary" size="sm" className="font-semibold">
            <SparklesIcon className="text-primary" />
            Texte enrichi
          </Button>
          <Button variant="secondary" size="sm" className="font-semibold" aria-label="Son activé">
            <Volume2Icon />
            Son
          </Button>
          <Button variant="secondary" size="sm" className="font-semibold">
            <AtSignIcon />
            Éléments
          </Button>
        </div>
      </PanelCard>

      <button
        type="button"
        className="bg-card focus-visible:ring-ring/60 flex shrink-0 items-center justify-between rounded-xl border px-3.5 py-2 text-left outline-none hover:bg-white/8 focus-visible:ring-3"
      >
        <span>
          <span className="text-muted-foreground block text-xs">Modèle</span>
          <span className="text-sm font-semibold">Aurora 2.0</span>
        </span>
        <ChevronRightIcon className="text-muted-foreground size-4" />
      </button>

      <div className="grid grid-cols-3 gap-2">
        {SETTINGS.map(({ label, value, icon: Icon }) => (
          <Button
            key={label}
            variant="ghost"
            aria-label={`${label} : ${value}`}
            className="bg-card border-border h-10 justify-start rounded-xl px-3 font-semibold"
          >
            <Icon />
            {value}
          </Button>
        ))}
      </div>

      <GenerateButton href="/video/history" credits={30} />
    </>
  )
}
