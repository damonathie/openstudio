"use client"

import {
  AudioWaveformIcon,
  CopyIcon,
  DownloadIcon,
  HeartIcon,
  LanguagesIcon,
  ListFilterIcon,
  PlayIcon,
  RepeatIcon,
  SquareIcon,
  Trash2Icon,
} from "lucide-react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"

import ConfirmDialog from "@/components/ConfirmDialog"
import { Button } from "@/components/ui/button"
import { Progress, ProgressValue } from "@/components/ui/progress"
import { AUDIO_TABS, voiceById } from "@/lib/audio"
import { downloadAudio, stop, togglePlay, usePlaying } from "@/lib/audio-player"
import {
  recreateAudio,
  removeAudio,
  summaryOf,
  titleOf,
  toggleFavoriteAudio,
  useAudioStore,
  type AudioItem,
} from "@/lib/audio-store"
import { copyText } from "@/lib/copy-text"
import { dayOf, isReady, progressOf } from "@/lib/creation-store"
import { notify } from "@/lib/notice"
import { cn } from "@/lib/utils"

import { AudioPanel } from "./audio-panel"
import { SettingSelect } from "./setting-select"
import { StageToolbar } from "./stage-toolbar"
import { Waveform } from "./waveform"
import { Workspace } from "./workspace"

const ALL = "Tous les sons"
const FAVORITES = "Favoris"
const FILTERS = [ALL, ...AUDIO_TABS.map((tab) => tab.label), FAVORITES]
const hrefOf = (item: Pick<AudioItem, "mode">) => AUDIO_TABS.find((tab) => tab.id === item.mode)!.href

const matches = (item: AudioItem, filter: string) =>
  filter === ALL ||
  (filter === FAVORITES ? item.favorite : AUDIO_TABS.find((tab) => tab.id === item.mode)!.label === filter)

// Une forme d’onde propre à chaque création.
const seedOf = (id: string) => [...id].reduce((sum, letter) => sum + letter.charCodeAt(0), 0) % 97

function Row({ item, now }: { item: AudioItem; now: number }) {
  const router = useRouter()
  const playing = usePlaying()
  const active = playing.id === item.id
  const ready = isReady(item, now)
  const title = titleOf(item)
  const summary = summaryOf(item)
  const usesVoice = item.mode === "speech" || item.mode === "voice"
  const Icon = item.mode === "translate" ? LanguagesIcon : AudioWaveformIcon

  if (!ready) {
    return (
      <li className="bg-card flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border p-3">
        <span className="bg-secondary grid size-12 shrink-0 place-items-center rounded-lg">
          <Icon className="text-primary size-5 animate-pulse motion-reduce:animate-none" />
        </span>
        <div className="min-w-0 flex-1">
          <strong className="block truncate text-sm font-semibold">{title}</strong>
          <span className="text-muted-foreground block truncate text-[13px]">{summary}</span>
        </div>
        <Progress
          value={progressOf(item, now)}
          aria-label="Avancement de la génération"
          className="order-last w-full flex-row-reverse flex-nowrap items-center md:order-none md:w-56"
        >
          <ProgressValue className="text-foreground font-semibold" />
        </Progress>
        <Button
          variant="secondary"
          className="px-3.5 font-semibold"
          onClick={() => removeAudio(item.id, "Génération annulée")}
        >
          Annuler
        </Button>
      </li>
    )
  }

  const actions = [
    {
      label: "Favori",
      icon: HeartIcon,
      pressed: item.favorite,
      onClick: () => toggleFavoriteAudio(item.id),
    },
    ...(item.mode === "speech"
      ? [{ label: "Copier le texte", icon: CopyIcon, onClick: () => copyText(item.text, "Texte copié") }]
      : []),
    { label: "Télécharger", icon: DownloadIcon, onClick: () => downloadAudio(item) },
    {
      label: "Recréer",
      icon: RepeatIcon,
      onClick: () => {
        recreateAudio(item)
        notify("Réglages repris : modifie-les ou relance")
        router.push(hrefOf(item))
      },
    },
  ]

  return (
    <li className="bg-card flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border p-3">
      <button
        type="button"
        aria-label={`${active ? "Arrêter" : "Écouter"} : ${title}, ${summary}`}
        onClick={() => togglePlay(item)}
        style={{ backgroundImage: usesVoice ? voiceById(item.voice).background : undefined }}
        className={cn(
          "focus-visible:ring-ring grid size-12 shrink-0 place-items-center rounded-lg text-black outline-none focus-visible:ring-3",
          !usesVoice && "bg-primary"
        )}
      >
        {active ? (
          <SquareIcon className="size-4 fill-current" />
        ) : (
          <PlayIcon className="size-5 fill-current" />
        )}
      </button>
      <div className="min-w-0 flex-1">
        <strong className="block truncate text-sm font-semibold">{title}</strong>
        <span className="text-muted-foreground block truncate text-[13px]">{summary}</span>
      </div>
      <Waveform
        seed={seedOf(item.id)}
        progress={active ? playing.progress : 0}
        className="order-last w-full text-white/45 md:order-none md:w-56"
      />
      <div className="flex w-full justify-between md:w-45 md:justify-end">
        {actions.map(({ label, icon: ActionIcon, pressed, onClick }) => (
          <Button
            key={label}
            variant="ghost"
            size="icon-lg"
            aria-label={label}
            aria-pressed={pressed}
            onClick={onClick}
          >
            <ActionIcon className={pressed ? "fill-primary text-primary" : undefined} />
          </Button>
        ))}
        <ConfirmDialog
          trigger={
            <Button variant="ghost" size="icon-lg" aria-label="Supprimer">
              <Trash2Icon />
            </Button>
          }
          title="Supprimer ce son ?"
          description="Il sera effacé définitivement de cet appareil."
          confirmLabel="Supprimer le son"
          onConfirm={() => {
            if (active) stop()
            removeAudio(item.id, "Son supprimé")
          }}
        />
      </div>
    </li>
  )
}

export function AudioHistory() {
  const { loaded, now, form, items } = useAudioStore((state) => state)
  const [filter, setFilter] = useState(ALL)
  const days = new Map<string, AudioItem[]>()
  for (const item of items.filter((sound) => matches(sound, filter))) {
    const day = dayOf(item.createdAt, now)
    days.set(day, [...(days.get(day) ?? []), item])
  }

  // Pas de son qui continue sans bouton pour l’arrêter.
  useEffect(() => stop, [])

  return (
    <Workspace stageFirst panel={<AudioPanel mode={form.mode} />}>
      <h1 className="sr-only">Historique audio</h1>
      <StageToolbar active="history" historyHref="/audio/history" howHref={hrefOf(form)}>
        <div>
          <SettingSelect
            label="Filtrer"
            icon={ListFilterIcon}
            value={filter}
            options={FILTERS}
            onChange={setFilter}
          />
        </div>
      </StageToolbar>
      {loaded && !days.size ? (
        <p className="text-muted-foreground py-24 text-center text-sm">
          {filter === FAVORITES
            ? "Touche le cœur d’un son pour le retrouver ici."
            : "Tes sons apparaîtront ici."}
        </p>
      ) : null}
      {/* Masqué jusqu’à la lecture du travail enregistré, pour ne pas montrer les exemples par erreur. */}
      <div className={cn("flex flex-col gap-6", !loaded && "invisible")}>
        {[...days].map(([day, sounds]) => (
          <section key={day} aria-label={day}>
            <h2 className="mb-2 text-sm font-semibold">{day}</h2>
            <ul className="flex flex-col gap-2">
              {sounds.map((item) => (
                <Row key={item.id} item={item} now={now} />
              ))}
            </ul>
          </section>
        ))}
      </div>
    </Workspace>
  )
}
