import { DownloadIcon, HeartIcon, LayoutGridIcon, ListFilterIcon } from "lucide-react"

import { ImagePromptBar } from "@/components/studio/image-prompt-bar"
import { Button } from "@/components/ui/button"
import { IMAGES } from "@/lib/images"

export const metadata = { title: "Image" }

export default function ImagePage() {
  return (
    <main className="flex min-h-0 flex-1 flex-col gap-3 px-4 pb-4 lg:overflow-y-auto">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="title-caps text-xl">Tes images</h1>
        <div className="flex gap-2">
          <Button variant="secondary" className="px-3">
            <ListFilterIcon />
            Filtrer
          </Button>
          <Button variant="secondary" className="px-3">
            <LayoutGridIcon />
            Affichage
          </Button>
        </div>
      </div>
      {/* Rangées de même hauteur : chaque image prend une largeur proportionnelle à son format. */}
      <ul className="flex flex-wrap gap-2 after:grow-[4] after:content-[''] max-md:grid max-md:grid-cols-2 max-md:after:hidden">
        {IMAGES.map((image) => (
          <li
            key={image.alt}
            style={{ flexGrow: image.ratio, flexBasis: `${image.ratio * 13}rem`, aspectRatio: image.ratio }}
            className="group relative min-w-0 overflow-hidden rounded-xl max-md:aspect-square!"
          >
            <button
              type="button"
              className="focus-visible:ring-ring block size-full rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-inset"
            >
              <img
                loading="lazy"
                src={image.src}
                alt={image.alt}
                style={{ filter: image.filter }}
                className="size-full object-cover"
              />
            </button>
            <div className="absolute top-2 right-2 flex gap-1.5 transition-opacity md:opacity-0 md:group-focus-within:opacity-100 md:group-hover:opacity-100">
              <Button variant="overlay" size="icon-lg" aria-label={`Ajouter aux favoris : ${image.alt}`}>
                <HeartIcon />
              </Button>
              <Button variant="overlay" size="icon-lg" aria-label={`Télécharger : ${image.alt}`}>
                <DownloadIcon />
              </Button>
            </div>
          </li>
        ))}
      </ul>
      <ImagePromptBar />
    </main>
  )
}
