import { AudioLinesIcon, ChevronRightIcon, ImageIcon, ScissorsIcon, VideoIcon } from "lucide-react"
import Link from "next/link"

import { LinkButton } from "@/components/studio/link-button"
import { PresetCard } from "@/components/studio/preset-card"
import { NewBadge } from "@/components/studio/specs"
import { GRADIENTS, TRENDING } from "@/lib/studio"
import { cn } from "@/lib/utils"

const HIGHLIGHTS = [
  {
    title: "Aurora 2.0 est arrivé",
    text: "Des vidéos 1080p avec le son, à partir d’un simple texte",
    background: GRADIENTS.aurora,
    action: "Essayer",
  },
  {
    title: "Images de début et de fin",
    text: "Fixe la première et la dernière image, le modèle met en scène le reste",
    background: GRADIENTS.frames,
  },
  {
    title: "Plus de 250 effets de caméra",
    text: "Zoom compensé, drone FPV ou bullet time, appliqués en un clic",
    background: GRADIENTS.camera,
  },
]

const TOOLS = [
  {
    title: "Créer une vidéo",
    text: "Pars d’un texte ou d’une image",
    href: "/video",
    icon: VideoIcon,
    featured: true,
  },
  {
    title: "Modifier une vidéo",
    text: "Change le style, la durée ou un détail",
    href: "/video/edit",
    icon: ScissorsIcon,
  },
  { title: "Image", text: "Génère des images à animer", href: "/image", icon: ImageIcon },
  { title: "Audio", text: "Ajoute voix, musique et bruitages", href: "/audio", icon: AudioLinesIcon },
]

export default function ExplorePage() {
  return (
    <main className="flex min-h-0 flex-1 flex-col gap-7 px-4 pt-1 pb-4 lg:overflow-y-auto">
      <h1 className="sr-only">Explorer</h1>
      <ul className="grid gap-4 md:grid-cols-3">
        {HIGHLIGHTS.map((item) => (
          <li key={item.title}>
            <div
              className="flex aspect-video items-end rounded-xl p-4"
              style={{ backgroundImage: item.background }}
            >
              {item.action ? (
                <LinkButton href="/video" variant="cta" size="lg" className="px-3.5 font-semibold">
                  {item.action}
                </LinkButton>
              ) : null}
            </div>
            <h2 className="title-caps mt-3 text-[15px]">{item.title}</h2>
            <p className="text-muted-foreground text-[13px]">{item.text}</p>
          </li>
        ))}
      </ul>

      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {TOOLS.map(({ title, text, href, icon: Icon, featured }) => (
          <li key={title}>
            <Link
              href={href}
              className={cn(
                "bg-card focus-visible:ring-ring/60 flex h-29 flex-col rounded-2xl border p-4 transition-colors outline-none hover:bg-white/8 focus-visible:ring-3",
                featured && "border-primary/40"
              )}
            >
              <span className="flex items-start justify-between">
                <Icon className={cn("size-5", featured && "text-primary")} />
                {featured ? <NewBadge /> : null}
              </span>
              <strong className="mt-auto text-[15px] font-semibold">{title}</strong>
              <span className="text-muted-foreground text-[13px]">{text}</span>
            </Link>
          </li>
        ))}
      </ul>

      <section aria-labelledby="trending">
        <div className="mb-2 flex items-center justify-between">
          <h2 id="trending" className="title-caps text-xl">
            Effets du moment
          </h2>
          <LinkButton href="/video/presets" variant="ghost" className="-mr-2">
            Tout voir
            <ChevronRightIcon />
          </LinkButton>
        </div>
        <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {TRENDING.map((preset) => (
            <li key={preset.id}>
              <PresetCard preset={preset} className="aspect-[226/289]" />
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}
