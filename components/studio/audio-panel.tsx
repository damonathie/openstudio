"use client"

import { AudioLinesIcon, MusicIcon } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState } from "react"

import { Textarea } from "@/components/ui/textarea"
import { Toggle } from "@/components/ui/toggle"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { AUDIO_TABS, LANGUAGES, PACES, SOUNDS, VOICES, type AudioMode } from "@/lib/audio"
import {
  generateAudio,
  importSource,
  updateAudioForm,
  useAudioStore,
  type AudioForm,
} from "@/lib/audio-store"

import { ChoiceRow } from "./choice-row"
import { FileZone } from "./file-zone"
import { GenerateButton } from "./generate-button"
import { PanelTabs } from "./panel-tabs"
import { PanelCard } from "./workspace"

const CHOICE = "aria-pressed:border-primary border-border border bg-white/4 aria-pressed:bg-white/8"

function VoicePicker({ value }: { value: string }) {
  return (
    <PanelCard className="shrink-0 pt-2.5">
      <span className="text-muted-foreground text-[13px]">Voix</span>
      <ToggleGroup
        value={[value]}
        onValueChange={([voice]) => voice && updateAudioForm({ voice })}
        aria-label="Voix"
        className="mt-1.5 grid w-full grid-cols-2 items-stretch"
      >
        {VOICES.map((voice) => (
          <ToggleGroupItem
            key={voice.id}
            value={voice.id}
            className={`${CHOICE} h-auto justify-start gap-2.5 p-2 text-left whitespace-normal`}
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
  value,
  onChange,
}: {
  id: string
  label: string
  placeholder: string
  optional?: boolean
  value: string
  onChange: (value: string) => void
}) {
  return (
    <PanelCard className="shrink-0">
      <div className="text-muted-foreground flex justify-between text-[13px]">
        <label htmlFor={id}>{label}</label>
        {optional ? <span className="text-[11px]">Facultatif</span> : null}
      </div>
      <Textarea
        id={id}
        value={value}
        maxLength={2000}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="mt-1 max-h-60 min-h-26 resize-none rounded-none border-0 bg-transparent p-0 leading-normal focus-visible:ring-0 md:text-sm"
      />
    </PanelCard>
  )
}

function SourceZone({ source, hint }: { source: AudioForm["source"]; hint: string }) {
  return (
    <FileZone
      icon={AudioLinesIcon}
      title="Ajoute ta vidéo ou ton audio"
      hint={hint}
      accept="audio/*,video/*"
      file={source && { name: source.name, detail: `${Math.max(1, Math.round(source.duration))} s de son` }}
      onFile={importSource}
      onRemove={() => updateAudioForm({ source: null })}
    />
  )
}

function Fields({ mode, form }: { mode: AudioMode; form: AudioForm }) {
  switch (mode) {
    case "speech":
      return (
        <>
          <TextCard
            id="script"
            label="Texte à lire"
            placeholder="Écris exactement ce que la voix doit dire."
            value={form.text}
            onChange={(text) => updateAudioForm({ text })}
          />
          <VoicePicker value={form.voice} />
          <ChoiceRow
            label="Rythme"
            options={Object.keys(PACES)}
            value={form.pace}
            onChange={(pace) => updateAudioForm({ pace })}
          />
        </>
      )
    case "voice":
      return (
        <>
          <SourceZone source={form.source} hint="MP4, MP3 ou WAV, 3 minutes au plus" />
          <VoicePicker value={form.voice} />
        </>
      )
    case "translate":
      return (
        <>
          <SourceZone source={form.source} hint="MP4, MP3 ou WAV, 3 minutes au plus" />
          <ChoiceRow
            label="Traduire en"
            options={LANGUAGES}
            value={form.language}
            onChange={(language) => updateAudioForm({ language })}
          />
          <ChoiceRow
            label="Ajuster les lèvres"
            options={["Oui", "Non"]}
            value={form.lips}
            onChange={(lips) => updateAudioForm({ lips })}
          />
          <p className="text-muted-foreground px-1 text-[13px]">
            Démonstration : la traduction n’est pas encore branchée, tu entendras le son d’origine.
          </p>
        </>
      )
    case "effects":
      return (
        <>
          <SourceZone source={form.source} hint="Facultatif : les sons s’y ajoutent" />
          <PanelCard className="shrink-0 pt-2.5">
            <span id="sounds" className="text-muted-foreground text-[13px]">
              Sons à ajouter
            </span>
            <ToggleGroup
              multiple
              value={form.sounds}
              onValueChange={(sounds) => updateAudioForm({ sounds })}
              aria-labelledby="sounds"
              className="mt-1.5 grid w-full grid-cols-2"
            >
              {SOUNDS.map(({ name, icon: Icon }) => (
                <ToggleGroupItem key={name} value={name} className={`${CHOICE} h-10 justify-start px-3`}>
                  <Icon />
                  {name}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
            <Toggle
              pressed={form.music}
              onPressedChange={(music) => updateAudioForm({ music })}
              className={`${CHOICE} mt-2 h-10 w-full justify-start px-3`}
            >
              <MusicIcon />
              Musique de fond
            </Toggle>
          </PanelCard>
          <TextCard
            id="sound-notes"
            label="Autre chose ?"
            placeholder="Des voix au loin, une porte qui se ferme doucement…"
            optional
            value={form.notes}
            onChange={(notes) => updateAudioForm({ notes })}
          />
        </>
      )
  }
}

export function AudioPanel({ mode }: { mode: AudioMode }) {
  const router = useRouter()
  const form = useAudioStore((state) => state.form)
  // L’erreur disparaît dès que le formulaire change.
  const [failure, setFailure] = useState({ form, error: "" })
  const error = failure.form === form ? failure.error : ""

  return (
    <>
      <PanelTabs label="Modes audio" tabs={AUDIO_TABS} active={mode} />
      <Fields mode={mode} form={form} />
      {error ? (
        <p role="alert" className="text-destructive px-1 text-[13px] font-medium">
          {error}
        </p>
      ) : null}
      <GenerateButton
        onGenerate={() => {
          const problem = generateAudio(mode)
          if (problem) setFailure({ form, error: problem })
          else router.push("/audio/history")
        }}
      />
    </>
  )
}
