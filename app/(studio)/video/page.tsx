import { PlayIcon } from "lucide-react"

import { CreateVideoPanel } from "@/components/studio/create-video-panel"
import { StageToolbar } from "@/components/studio/stage-toolbar"
import { UploadStep } from "@/components/studio/upload-step"
import { Workspace } from "@/components/studio/workspace"
import { GRADIENTS } from "@/lib/studio"

export const metadata = { title: "Vidéo" }

function PresetStep() {
  return (
    <div aria-hidden="true" className="flex size-full items-center gap-2.5 overflow-hidden rounded-2xl">
      <span className="h-37 flex-1 rounded-lg bg-linear-to-b from-[#363432] to-[#1a1a1b]" />
      <span className="border-primary h-46 flex-[1.18] rounded-xl border-2 bg-linear-to-b from-[#c3d1bf] via-[#6b8a68] to-[#2f4838]" />
      <span className="h-37 flex-1 rounded-lg bg-linear-to-b from-[#2d333d] to-[#191b20]" />
    </div>
  )
}

function ResultStep() {
  return (
    <div aria-hidden="true" className="size-full rounded-2xl bg-black p-5">
      <div
        className="grid size-full place-items-center rounded-lg border-3 border-white"
        style={{ backgroundImage: GRADIENTS.result }}
      >
        <span className="grid size-11 place-items-center rounded-full bg-black/60">
          <PlayIcon className="size-4 fill-current" />
        </span>
      </div>
    </div>
  )
}

const STEPS = [
  {
    title: "Ajoute une image",
    text: "Importe ou génère l’image de départ de ton animation",
    visual: UploadStep,
  },
  { title: "Choisis un effet", text: "L’effet détermine le mouvement de ton image", visual: PresetStep },
  {
    title: "Récupère ta vidéo",
    text: "Clique sur « Générer » pour obtenir ta vidéo animée !",
    visual: ResultStep,
  },
]

export default function VideoPage() {
  return (
    <Workspace panel={<CreateVideoPanel />}>
      <StageToolbar active="how" />
      <div className="mx-auto max-w-245 py-6 lg:px-3 lg:pt-18">
        <h1 className="title-caps text-3xl tracking-tight sm:text-[40px] sm:leading-tight">
          Crée des vidéos en un clic
        </h1>
        <p className="text-muted-foreground mt-2 text-sm">
          Plus de 250 effets pour la caméra, le cadrage et les effets visuels, ou l’effet général pour tout
          régler toi-même.
        </p>
        <ol className="mt-8 grid gap-6 md:grid-cols-[292fr_344fr_292fr]">
          {STEPS.map(({ title, text, visual: Visual }) => (
            <li key={title}>
              <div className="h-59">
                <Visual />
              </div>
              <h2 className="title-caps mt-4 text-[15px]">{title}</h2>
              <p className="text-muted-foreground mt-1 text-[13px]">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </Workspace>
  )
}
