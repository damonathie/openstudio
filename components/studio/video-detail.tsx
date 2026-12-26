"use client"

import {
  CopyIcon,
  DownloadIcon,
  EllipsisIcon,
  Forward,
  HeartIcon,
  ImageIcon,
  MaximizeIcon,
  PauseIcon,
  RepeatIcon,
  Volume2Icon,
  XIcon,
} from "lucide-react"
import { useRouter } from "next/navigation"
import { useRef } from "react"

import { LinkButton } from "@/components/studio/link-button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { Slider } from "@/components/ui/slider"
import type { Video } from "@/lib/studio"

import { PanelCard } from "./workspace"

function Player({ video }: { video: Video }) {
  return (
    <div
      className="relative aspect-video w-full overflow-hidden rounded-xl"
      style={{ backgroundImage: video.background }}
    >
      <div className="absolute inset-x-0 bottom-0 flex items-center gap-3 px-4 py-3 text-[13px] font-medium text-white">
        <button type="button" aria-label="Pause">
          <PauseIcon className="size-4 fill-current" />
        </button>
        <span id="playback" className="sr-only">
          Position de lecture
        </span>
        <span className="tabular-nums">0:03 / 0:07</span>
        <Slider
          defaultValue={[43]}
          aria-labelledby="playback"
          className="flex-1 [&_[data-slot=slider-range]]:bg-white [&_[data-slot=slider-thumb]]:opacity-0 [&_[data-slot=slider-track]]:bg-white/30"
        />
        <button type="button" aria-label="Couper le son">
          <Volume2Icon className="size-4" />
        </button>
        <button type="button" aria-label="Plein écran">
          <MaximizeIcon className="size-4" />
        </button>
      </div>
    </div>
  )
}

export function VideoDetail({ video }: { video: Video }) {
  const router = useRouter()
  const popup = useRef<HTMLDivElement>(null)
  const facts = [
    ["Modèle", video.model],
    ["Effet", video.preset],
    ["Durée", video.duration],
    ["Résolution", `${video.resolution} · ${video.ratio}`],
    ["Création", video.created],
  ]

  return (
    <Dialog open onOpenChange={(open) => !open && router.push("/video/history")}>
      <DialogContent
        ref={popup}
        initialFocus={popup}
        showCloseButton={false}
        overlayClassName="bg-transparent supports-backdrop-filter:backdrop-blur-none"
        className="top-0 left-0 flex h-dvh w-full max-w-none translate-x-0 translate-y-0 flex-col gap-0 overflow-y-auto rounded-none bg-black/75 p-0 ring-0 sm:max-w-none lg:flex-row lg:overflow-hidden"
      >
        <div className="flex min-w-0 items-center p-4 lg:flex-1 lg:p-10">
          <Player video={video} />
        </div>
        <aside className="bg-surface flex flex-1 flex-col gap-4 border-l p-4 lg:w-84 lg:flex-none lg:overflow-y-auto">
          <DialogTitle className="sr-only">Fiche de la vidéo</DialogTitle>
          <div className="flex items-center gap-2.5">
            <Avatar size="lg" className="size-9">
              <AvatarFallback className="bg-linear-to-br from-[#d6f56a] to-[#9ed052]" />
            </Avatar>
            <div className="leading-tight">
              <strong className="block text-sm font-semibold">{video.author}</strong>
              <span className="text-muted-foreground text-xs">Auteure</span>
            </div>
            <DialogClose
              render={<Button variant="ghost" size="icon-lg" className="ml-auto" aria-label="Fermer" />}
            >
              <XIcon />
            </DialogClose>
          </div>

          <PanelCard className="p-3.5">
            <div className="mb-1.5 flex items-center justify-between">
              <h2 className="text-muted-foreground text-xs font-medium tracking-wider">DESCRIPTION</h2>
              <Button variant="ghost" size="sm" className="-mr-2">
                <CopyIcon />
                Copier
              </Button>
            </div>
            <DialogDescription className="text-foreground leading-normal">{video.prompt}</DialogDescription>
          </PanelCard>

          <PanelCard className="px-3.5 py-0">
            <dl className="divide-y">
              {facts.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 py-2.5">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
          </PanelCard>

          <div className="mt-auto grid grid-cols-2 gap-2">
            <LinkButton href="/video" variant="cta" className="h-11.5 rounded-xl font-semibold">
              <RepeatIcon />
              Recréer
            </LinkButton>
            <Button variant="secondary" className="h-11.5 rounded-xl font-semibold">
              <ImageIcon />
              Référence
            </Button>
            <div className="col-span-2 flex gap-2">
              <Button variant="secondary" className="h-11 flex-1 rounded-xl font-semibold">
                <DownloadIcon />
                Télécharger
              </Button>
              <Button variant="secondary" className="size-11 rounded-xl" aria-label="Ajouter aux favoris">
                <HeartIcon />
              </Button>
              <Button variant="secondary" className="size-11 rounded-xl" aria-label="Partager">
                <Forward />
              </Button>
              <Button variant="secondary" className="size-11 rounded-xl" aria-label="Plus d’options">
                <EllipsisIcon />
              </Button>
            </div>
          </div>
        </aside>
      </DialogContent>
    </Dialog>
  )
}
