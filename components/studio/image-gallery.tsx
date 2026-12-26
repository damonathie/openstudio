"use client"

import { DownloadIcon, HeartIcon, LayoutGridIcon, ListFilterIcon } from "lucide-react"
import { useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { Progress, ProgressValue } from "@/components/ui/progress"
import { isReady, progressOf } from "@/lib/creation-store"
import { downloadPicture } from "@/lib/download-picture"
import { removeImage, toggleFavoriteImage, useImageStore, type GeneratedImage } from "@/lib/image-store"
import { ratioOf } from "@/lib/picture"
import { cn } from "@/lib/utils"

import { ImageDetail } from "./image-detail"
import { ImagePromptBar } from "./image-prompt-bar"
import { PictureView } from "./picture-view"
import { SettingSelect } from "./setting-select"

const FILTERS: Record<string, (image: GeneratedImage) => boolean> = {
  "Toutes les images": () => true,
  "Mes créations": (image) => !image.example,
  Favoris: (image) => image.favorite,
}
const ALL = "Toutes les images"

// Hauteur d’une rangée, en rem.
const SIZES: Record<string, number> = {
  "Petites vignettes": 8.5,
  "Vignettes moyennes": 13,
  "Grandes vignettes": 19,
}

function GeneratingTile({ image, now }: { image: GeneratedImage; now: number }) {
  return (
    <div className="bg-card flex size-full flex-col items-center justify-center gap-3 rounded-xl border bg-[radial-gradient(ellipse_55%_65%_at_center,rgb(209_254_23/0.09),transparent)] p-3">
      <Progress
        value={progressOf(image, now)}
        aria-label="Avancement de la génération"
        className="w-full max-w-40 flex-row-reverse flex-nowrap items-center"
      >
        <ProgressValue className="text-foreground font-semibold" />
      </Progress>
      <Button
        variant="secondary"
        size="sm"
        className="font-semibold"
        onClick={() => removeImage(image.id, "Génération annulée")}
      >
        Annuler
      </Button>
    </div>
  )
}

function ReadyTile({ image, onOpen }: { image: GeneratedImage; onOpen: () => void }) {
  const title = image.prompt || "Image sans description"
  return (
    <>
      <button
        type="button"
        onClick={onOpen}
        aria-label={`Ouvrir : ${title}`}
        className="focus-visible:ring-ring block size-full rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-inset"
      >
        <PictureView picture={image} alt="" className="relative -z-1 size-full" />
      </button>
      <div
        className={cn(
          "absolute top-2 right-2 flex gap-1.5 transition-opacity md:group-focus-within:opacity-100 md:group-hover:opacity-100",
          !image.favorite && "md:opacity-0"
        )}
      >
        <Button
          variant="overlay"
          size="icon-lg"
          aria-label={`Favori : ${title}`}
          aria-pressed={image.favorite}
          onClick={() => toggleFavoriteImage(image.id)}
        >
          <HeartIcon className={image.favorite ? "fill-primary text-primary" : undefined} />
        </Button>
        <Button
          variant="overlay"
          size="icon-lg"
          aria-label={`Télécharger : ${title}`}
          onClick={() => downloadPicture(image, image.prompt)}
        >
          <DownloadIcon />
        </Button>
      </div>
    </>
  )
}

export function ImageGallery() {
  const { loaded, now, items } = useImageStore((state) => state)
  const [filter, setFilter] = useState(ALL)
  const [size, setSize] = useState("Vignettes moyennes")
  const [openId, setOpenId] = useState("")
  const top = useRef<HTMLDivElement>(null)
  const images = items.filter(FILTERS[filter])
  const open = items.find((image) => image.id === openId)

  return (
    <main className="flex min-h-0 flex-1 flex-col gap-3 px-4 pb-4 lg:overflow-y-auto">
      <div ref={top} className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="title-caps text-xl">Tes images</h1>
        <div className="flex gap-2">
          <SettingSelect
            label="Filtrer"
            icon={ListFilterIcon}
            value={filter}
            options={Object.keys(FILTERS)}
            onChange={setFilter}
          />
          <SettingSelect
            label="Affichage"
            icon={LayoutGridIcon}
            value={size}
            options={Object.keys(SIZES)}
            onChange={setSize}
            className="max-md:hidden"
          />
        </div>
      </div>
      {loaded && !images.length ? (
        <p className="text-muted-foreground flex-1 py-24 text-center text-sm">
          {filter === "Favoris"
            ? "Touche le cœur d’une image pour la retrouver ici."
            : "Décris une image pour commencer."}
        </p>
      ) : null}
      {/* Rangées de même hauteur : chaque image prend une largeur proportionnelle à son format.
          Masqué jusqu’à la lecture du travail enregistré, pour ne pas montrer les exemples par erreur. */}
      <ul
        className={cn(
          "flex flex-wrap gap-2 after:grow-[4] after:content-[''] max-md:grid max-md:grid-cols-2 max-md:after:hidden",
          !loaded && "invisible"
        )}
      >
        {images.map((image) => {
          const ratio = ratioOf(image.ratio)
          return (
            <li
              key={image.id}
              style={{ flexGrow: ratio, flexBasis: `${ratio * SIZES[size]}rem`, aspectRatio: ratio }}
              className="group relative isolate min-w-0 overflow-hidden rounded-xl max-md:aspect-square!"
            >
              {isReady(image, now) ? (
                <ReadyTile image={image} onOpen={() => setOpenId(image.id)} />
              ) : (
                <GeneratingTile image={image} now={now} />
              )}
            </li>
          )
        })}
      </ul>
      <ImagePromptBar
        onGenerated={() => {
          // Les nouvelles images arrivent en tête de galerie.
          if (filter === "Favoris") setFilter(ALL)
          top.current?.scrollIntoView({ block: "end" })
        }}
      />
      {open ? <ImageDetail image={open} now={now} onClose={() => setOpenId("")} /> : null}
    </main>
  )
}
