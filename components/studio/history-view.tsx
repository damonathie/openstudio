import { DownloadIcon, HeartIcon, LayoutGridIcon, Maximize2Icon, PlayIcon, Rows2Icon } from "lucide-react"
import Link from "next/link"

import { LinkButton } from "@/components/studio/link-button"
import { Button } from "@/components/ui/button"
import { Progress, ProgressValue } from "@/components/ui/progress"
import { Slider } from "@/components/ui/slider"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { JOB, VIDEOS } from "@/lib/studio"

import { CreateVideoPanel } from "./create-video-panel"
import { Specs } from "./specs"
import { StageToolbar } from "./stage-toolbar"
import { Workspace } from "./workspace"

// Une ligne de l'historique : la vidéo, et ses informations à côté.
function HistoryRow({ media, children }: { media: React.ReactNode; children: React.ReactNode }) {
  return (
    <li className="grid grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-[minmax(0,1fr)_9rem] md:gap-4">
      {media}
      <div className="flex flex-col gap-2 text-sm">{children}</div>
    </li>
  )
}

function GeneratingTile() {
  return (
    <div className="bg-card flex aspect-video min-h-64 w-full flex-col items-center justify-center rounded-xl border bg-[radial-gradient(ellipse_55%_65%_at_center,rgb(209_254_23/0.09),transparent)] p-4 text-center">
      <svg
        viewBox="0 0 40 40"
        fill="none"
        className="text-primary size-10 animate-spin motion-reduce:animate-none"
        aria-hidden="true"
      >
        <path d="M20 3a17 17 0 0 1 15 9" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
      </svg>
      <h2 className="title-caps mt-6 text-lg">Ta vidéo est en cours de création</h2>
      <p className="text-muted-foreground mt-1 text-sm">Compte 1 à 2 minutes. Tu peux continuer à créer.</p>
      <Progress
        value={JOB.progress}
        aria-label="Avancement de la génération"
        className="mt-3 w-full max-w-76 flex-row-reverse flex-nowrap items-center"
      >
        <ProgressValue className="text-foreground font-semibold" />
      </Progress>
      <LinkButton href="/video" variant="secondary" className="mt-4 px-3.5 font-semibold">
        Annuler
      </LinkButton>
    </div>
  )
}

export function HistoryView() {
  return (
    <Workspace stageFirst panel={<CreateVideoPanel prompt={JOB.prompt} />}>
      <h1 className="sr-only">Historique des vidéos</h1>
      <StageToolbar active="history">
        <div className="flex items-center gap-3">
          <Maximize2Icon className="text-muted-foreground hidden size-4 sm:block" aria-hidden="true" />
          <span id="thumbnail-size" className="sr-only">
            Taille des vignettes
          </span>
          <Slider
            defaultValue={[100]}
            aria-labelledby="thumbnail-size"
            className="hidden data-horizontal:w-24 sm:block [&_[data-slot=slider-range]]:bg-white/30"
          />
          <ToggleGroup defaultValue={["list"]} spacing={1} aria-label="Affichage">
            <ToggleGroupItem value="list">
              <Rows2Icon />
              Liste
            </ToggleGroupItem>
            <ToggleGroupItem value="grid" className="text-muted-foreground">
              <LayoutGridIcon />
              Grille
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
      </StageToolbar>
      <ul className="flex flex-col gap-4">
        <HistoryRow media={<GeneratingTile />}>
          <span className="text-primary mt-1 flex items-center gap-1.5 text-[13px] font-medium">
            <span className="bg-primary size-1.5 rounded-full" />
            En cours
          </span>
          <strong className="font-semibold">{JOB.model}</strong>
          <Specs items={JOB.specs} />
          <span className="text-muted-foreground text-[13px] md:mt-auto md:pb-1">À l’instant</span>
        </HistoryRow>
        {VIDEOS.map((video) => (
          <HistoryRow
            key={video.id}
            media={
              <div
                className="relative aspect-video overflow-hidden rounded-xl"
                style={{ backgroundImage: video.background }}
              >
                <Link
                  href={`/video/history/${video.id}`}
                  aria-label={`Ouvrir la vidéo : ${video.prompt}`}
                  className="group focus-visible:ring-ring absolute inset-0 grid place-items-center rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-inset"
                >
                  <span className="grid size-14 place-items-center rounded-full bg-black/45 text-white transition-colors group-hover:bg-black/65">
                    <PlayIcon className="size-5 fill-current" />
                  </span>
                </Link>
                <div className="absolute top-3 right-3 flex gap-1.5">
                  <Button variant="overlay" size="icon-lg" aria-label="Ajouter aux favoris">
                    <HeartIcon />
                  </Button>
                  <Button variant="overlay" size="icon-lg" aria-label="Télécharger">
                    <DownloadIcon />
                  </Button>
                </div>
              </div>
            }
          >
            <strong className="mt-1 font-semibold">{video.model}</strong>
            <Specs items={[video.resolution, video.duration, video.ratio]} />
            <span className="text-muted-foreground text-[13px]">{video.created}</span>
          </HistoryRow>
        ))}
      </ul>
    </Workspace>
  )
}
