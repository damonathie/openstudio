import { FilmIcon, MusicIcon } from "lucide-react"

import { Textarea } from "@/components/ui/textarea"
import { Toggle } from "@/components/ui/toggle"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { AUDIO_TABS, LANGUAGES, SOUNDS, VOICES, type AudioMode } from "@/lib/audio"

import { ChoiceRow } from "./choice-row"
import { DropZone } from "./drop-zone"
import { GenerateButton } from "./generate-button"
import { PanelTabs } from "./panel-tabs"
import { PanelCard } from "./workspace"

function VoicePicker() {
  return (
    <PanelCard className="shrink-0 pt-2.5">
      <span className="text-muted-foreground text-[13px]">Voix</span>
      <ToggleGroup
        defaultValue={[VOICES[0].id]}
        aria-label="Voix"
        className="mt-1.5 grid w-full grid-cols-2 items-stretch"
      >
        {VOICES.map((voice) => (
          <ToggleGroupItem
            key={voice.id}
            value={voice.id}
            className="aria-pressed:border-primary border-border h-auto justify-start gap-2.5 border bg-white/4 p-2 text-left whitespace-normal aria-pressed:bg-white/8"
          >
            <span className="size-8 shrink-0 rounded-full" style={{ backgroundImage: voice.background }} />
            <span className="min-w-0 leading-tight">
              <span className="block text-[13px] font-semibold">{voice.name}</span>
              <span className="text-muted-foreground block text-[11px] font-normal">{voice.tone}</span>
            </span>
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </PanelCard>
  )
}

function TextCard({
  id,
  label,
  placeholder,
  optional,
}: {
  id: string
  label: string
  placeholder: string
  optional?: boolean
}) {
  return (
    <PanelCard className="shrink-0">
      <div className="text-muted-foreground flex justify-between text-[13px]">
        <label htmlFor={id}>{label}</label>
        {optional ? <span className="text-[11px]">Facultatif</span> : null}
      </div>
      <Textarea
        id={id}
        placeholder={placeholder}
        className="mt-1 min-h-26 resize-none rounded-none border-0 bg-transparent p-0 leading-normal focus-visible:ring-0 md:text-sm"
      />
    </PanelCard>
  )
}

const CLIP = <DropZone icon={FilmIcon} title="Ajoute ta vidéo" hint="MP4, MOV ou depuis Médias" />

const FIELDS: Record<AudioMode, React.ReactNode> = {
  speech: (
    <>
      <TextCard id="script" label="Texte à lire" placeholder="Écris exactement ce que la voix doit dire." />
      <VoicePicker />
      <ChoiceRow label="Rythme" options={["Lent", "Normal", "Rapide"]} selected="Normal" />
    </>
  ),
  voice: (
    <>
      {CLIP}
      <VoicePicker />
    </>
  ),
  translate: (
    <>
      {CLIP}
      <ChoiceRow label="Traduire en" options={LANGUAGES} />
      <ChoiceRow label="Ajuster les lèvres" options={["Oui", "Non"]} />
    </>
  ),
  effects: (
    <>
      {CLIP}
      <PanelCard className="shrink-0 pt-2.5">
        <span id="sounds" className="text-muted-foreground text-[13px]">
          Sons à ajouter
        </span>
        <ToggleGroup
          multiple
          defaultValue={["Vagues", "Pas"]}
          aria-labelledby="sounds"
          className="mt-1.5 grid w-full grid-cols-2"
        >
          {SOUNDS.map(({ name, icon: Icon }) => (
            <ToggleGroupItem
              key={name}
              value={name}
              className="aria-pressed:border-primary border-border h-10 justify-start border bg-white/4 px-3 aria-pressed:bg-white/8"
            >
              <Icon />
              {name}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <Toggle
          defaultPressed
          className="aria-pressed:border-primary border-border mt-2 h-10 w-full justify-start border bg-white/4 px-3 aria-pressed:bg-white/8"
        >
          <MusicIcon />
          Musique de fond
        </Toggle>
      </PanelCard>
      <TextCard
        id="sound-notes"
        label="Autre chose ?"
        placeholder="Des voix au loin, une porte qui se ferme doucement…"
        optional
      />
    </>
  ),
}

export function AudioPanel({ mode }: { mode: AudioMode }) {
  return (
    <>
      <PanelTabs label="Modes audio" tabs={AUDIO_TABS} active={mode} />
      {FIELDS[mode]}
      <GenerateButton href="/audio/history" />
    </>
  )
}
