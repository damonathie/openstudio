"use client"

import { useAuth } from "@clerk/nextjs"
import { DownloadIcon, HeartIcon, LayoutGridIcon, Maximize2Icon, PlayIcon, Rows2Icon } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"

import { LinkButton } from "@/components/studio/link-button"
import { Button } from "@/components/ui/button"
import { Progress, ProgressValue } from "@/components/ui/progress"
import { Slider } from "@/components/ui/slider"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { isReady, madeOn, progressOf } from "@/lib/creation-store"
import { downloadVideo, useClipExport } from "@/lib/clip-export"
import { notify } from "@/lib/notice"
import { cn } from "@/lib/utils"
import { recreate, removeVideo, toggleFavorite, useVideoStore, type Video } from "@/lib/video-store"

import { CreateVideoPanel } from "./create-video-panel"
import { Specs } from "./specs"
import { StageToolbar } from "./stage-toolbar"
import { VideoFrame } from "./video-frame"
import { Workspace } from "./workspace"

const elapsed = (duration: number) => {
  const seconds = Math.max(0, Math.floor(duration / 1000))
  return seconds < 60 ? `${seconds} s` : `${Math.floor(seconds / 60)} min ${seconds % 60} s`
}

function FailedTile({ video }: { video: Video }) {
  const router = useRouter()
  return (
    <div className="bg-card border-destructive/50 flex aspect-video w-full flex-col items-center justify-center rounded-xl border p-4 text-center">
      <strong className="text-sm font-semibold">Cette vidéo n’a pas pu être créée</strong>
      <p className="text-muted-foreground mt-1 max-w-110 text-[13px]">{video.failed}</p>
      <div className="mt-4 flex gap-2">
        <Button
          variant="secondary"
          className="font-semibold"
          onClick={() => {
            recreate(video)
            notify("Réglages repris : modifie-les ou relance")
            router.push("/video")
          }}
        >
          Reprendre
        </Button>
        <Button variant="ghost" onClick={() => removeVideo(video.id, "Vidéo retirée")}>
          Retirer
        </Button>
      </div>
    </div>
  )
}

function GeneratingTile({ video, now, compact }: { video: Video; now: number; compact: boolean }) {
  const { isSignedIn } = useAuth()
  return (
    <div
      className={cn(
        "bg-card flex aspect-video w-full flex-col items-center justify-center rounded-xl border bg-[radial-gradient(ellipse_55%_65%_at_center,rgb(209_254_23/0.09),transparent)] p-4 text-center",
        !compact && "min-h-64"
      )}
    >
      {compact ? null : (
        <>
          <svg
            viewBox="0 0 40 40"
            fill="none"
            className={cn("text-primary size-10", !video.paused && "animate-spin motion-reduce:animate-none")}
            aria-hidden="true"
          >
            <path d="M20 3a17 17 0 0 1 15 9" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
          </svg>
          <h2 className="title-caps mt-6 text-lg">
            {video.paused
              ? "Suivi en pause"
              : video.arriving
                ? "Ta vidéo arrive"
                : "Ta vidéo est en cours de création"}
          </h2>
          <p className="text-muted-foreground mt-1 text-sm">
            {video.paused
              ? `${video.paused} Reconnecte-toi avec le compte qui l’a lancée.`
              : video.arriving
                ? "Elle est dans ton compte : la copie sur cet appareil est en route."
                : video.job && isSignedIn === false
                  ? "Connecte-toi pour suivre cette vidéo : elle continue sans toi."
                  : video.waiting && now - video.createdAt > 15_000
                    ? "En attente de Trigger.dev : lance npx trigger.dev@latest dev dans un second terminal."
                    : video.job
                      ? "Compte quelques minutes. Tu peux continuer à créer, ou fermer la page et revenir."
                      : "Quelques secondes suffisent. Tu peux continuer à créer."}
          </p>
        </>
      )}
      {video.paused || video.arriving ? null : video.job ? (
        // Seedance n’indique pas son avancement : on montre le temps écoulé.
        <p className="mt-3 text-sm font-semibold tabular-nums">{elapsed(now - video.createdAt)}</p>
      ) : (
        <Progress
          value={progressOf(video, now)}
          aria-label="Avancement de la génération"
          className="mt-3 w-full max-w-76 flex-row-reverse flex-nowrap items-center"
        >
          <ProgressValue className="text-foreground font-semibold" />
        </Progress>
      )}
      <Button
        variant="secondary"
        size={compact ? "sm" : "default"}
        className="mt-4 px-3.5 font-semibold"
        onClick={() =>
          removeVideo(
            video.id,
            video.arriving
              ? "Vidéo supprimée de ton compte"
              : video.job
                ? "Vidéo retirée : la génération déjà lancée reste facturée"
                : "Génération annulée"
          )
        }
      >
        {video.arriving ? "Supprimer" : video.job ? "Retirer" : "Annuler"}
      </Button>
    </div>
  )
}

function ReadyTile({ video }: { video: Video }) {
  const exporting = useClipExport()
  const preparing = exporting.id === video.id
  return (
    <VideoFrame video={video} className="w-full">
      <Link
        href={`/video/history/${video.id}`}
        aria-label={`Ouvrir la vidéo : ${video.prompt || "sans description"}`}
        className="group focus-visible:ring-ring absolute inset-0 grid place-items-center rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-inset"
      >
        <span className="grid size-14 place-items-center rounded-full bg-black/45 text-white transition-colors group-hover:bg-black/65">
          <PlayIcon className="size-5 fill-current" />
        </span>
      </Link>
      <div className="absolute top-3 right-3 flex gap-1.5">
        <Button
          variant="overlay"
          size="icon-lg"
          aria-label="Favori"
          aria-pressed={video.favorite}
          onClick={() => toggleFavorite(video.id)}
        >
          <HeartIcon className={video.favorite ? "fill-primary text-primary" : undefined} />
        </Button>
        <Button
          variant="overlay"
          size="icon-lg"
          aria-label={preparing ? "Annuler le téléchargement" : "Télécharger"}
          onClick={() => downloadVideo(video)}
        >
          {preparing ? <span className="text-xs tabular-nums">{exporting.progress}%</span> : <DownloadIcon />}
        </Button>
      </div>
    </VideoFrame>
  )
}

export function HistoryView() {
  const { loaded, now, items: videos } = useVideoStore((state) => state)
  const [layout, setLayout] = useState("list")
  const [size, setSize] = useState(100)
  const grid = layout === "grid"

  return (
    <Workspace stageFirst panel={<CreateVideoPanel />}>
      <h1 className="sr-only">Historique des vidéos</h1>
      <StageToolbar active="history">
        <div className="flex items-center gap-3">
          <Maximize2Icon className="text-muted-foreground hidden size-4 sm:block" aria-hidden="true" />
          <span id="thumbnail-size" className="sr-only">
            Taille des vignettes
          </span>
          <Slider
            value={[size]}
            min={40}
            max={100}
            onValueChange={(value) => setSize(Number([value].flat()[0]))}
            aria-labelledby="thumbnail-size"
            className="hidden data-horizontal:w-24 sm:block [&_[data-slot=slider-range]]:bg-white/30"
          />
          <ToggleGroup
            value={[layout]}
            onValueChange={([next]) => next && setLayout(next)}
            spacing={1}
            aria-label="Affichage"
          >
            <ToggleGroupItem value="list" className="text-muted-foreground aria-pressed:text-foreground">
              <Rows2Icon />
              Liste
            </ToggleGroupItem>
            <ToggleGroupItem value="grid" className="text-muted-foreground aria-pressed:text-foreground">
              <LayoutGridIcon />
              Grille
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
      </StageToolbar>

      {loaded && !videos.length ? (
        <div className="flex flex-col items-center gap-4 py-24 text-center">
          <p className="text-muted-foreground text-sm">Tes vidéos apparaîtront ici.</p>
          <LinkButton href="/video" variant="secondary" size="lg" className="px-4 font-semibold">
            Voir le mode d’emploi
          </LinkButton>
        </div>
      ) : null}

      {/* Masqué jusqu’à la lecture du travail enregistré, pour ne pas montrer l’exemple par erreur. */}
      <ul
        className={cn("gap-4", grid ? "grid" : "flex flex-col", !loaded && "invisible")}
        style={
          grid
            ? { gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, ${size * 4.2}px), 1fr))` }
            : undefined
        }
      >
        {videos.map((video) => {
          const ready = isReady(video, now)
          return (
            <li
              key={video.id}
              className={cn(
                "grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3",
                !grid && "md:grid-cols-[minmax(0,1fr)_9rem] md:gap-4"
              )}
              style={grid ? undefined : { maxWidth: `${size}%` }}
            >
              {video.failed ? (
                <FailedTile video={video} />
              ) : ready ? (
                <ReadyTile video={video} />
              ) : (
                <GeneratingTile video={video} now={now} compact={grid || size < 65} />
              )}
              <div className="flex flex-col gap-2 text-sm">
                {ready || video.failed ? null : (
                  <span className="text-primary mt-1 flex items-center gap-1.5 text-[13px] font-medium">
                    <span className="bg-primary size-1.5 rounded-full" />
                    {video.paused ? "En pause" : video.arriving ? "Dans ton compte" : "En cours"}
                  </span>
                )}
                <strong className="mt-1 font-semibold">{video.model}</strong>
                <Specs items={[video.resolution, `${video.duration} s`, video.ratio]} />
                <span className="text-muted-foreground text-[13px]">{madeOn(video.createdAt, now)}</span>
              </div>
            </li>
          )
        })}
      </ul>
    </Workspace>
  )
}
