"use client"

import { useAuth, useClerk } from "@clerk/nextjs"
import {
  BoxIcon,
  ClockIcon,
  GemIcon,
  ImageIcon,
  PencilIcon,
  RectangleHorizontalIcon,
  SparklesIcon,
  Volume2Icon,
  VolumeXIcon,
  XIcon,
} from "lucide-react"
import { useRouter } from "next/navigation"
import { useEffect, useEffectEvent, useState } from "react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Toggle } from "@/components/ui/toggle"
import { notify } from "@/lib/notice"
import { rememberLaunch, takeLaunch } from "@/lib/pending-launch"
import { priceOf, resolutionsOf, seedanceModel } from "@/lib/seedance"
import { DURATIONS, GRADIENTS, MODELS, presetById, RATIOS, RESOLUTIONS } from "@/lib/studio"
import { generate, updateForm, useVideoStore } from "@/lib/video-store"

import { GenerateButton } from "./generate-button"
import { ImageInput } from "./image-input"
import { LinkButton } from "./link-button"
import { PanelTabs, VIDEO_TABS } from "./panel-tabs"
import { SettingSelect } from "./setting-select"
import { PanelCard } from "./workspace"

function FrameSlot({
  label,
  image,
  onChange,
}: {
  label: string
  image: string
  onChange: (image: string) => void
}) {
  if (image) {
    return (
      <div className="relative h-26 flex-1 overflow-hidden rounded-lg">
        <img src={image} alt={label} className="size-full object-cover" />
        <span className="absolute bottom-1.5 left-1.5 rounded-md bg-black/60 px-1.5 py-0.5 text-[11px] font-medium">
          {label}
        </span>
        <Button
          variant="overlay"
          size="icon-sm"
          className="absolute top-1.5 right-1.5"
          aria-label={`Retirer : ${label}`}
          onClick={() => onChange("")}
        >
          <XIcon />
        </Button>
      </div>
    )
  }
  return (
    <div className="focus-within:ring-ring/60 relative flex h-26 flex-1 flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-white/12 bg-white/[0.025] pt-2 text-[13px] focus-within:ring-3 hover:bg-white/5">
      <span className="text-muted-foreground absolute top-1.5 right-2 text-[11px]">Facultatif</span>
      <span className="grid size-8 place-items-center rounded-lg bg-white/7">
        <ImageIcon className="size-4" />
      </span>
      {label}
      <ImageInput label={`Importer : ${label}`} onImage={onChange} />
    </div>
  )
}

const offered = (model: string) => (seedanceModel(model) ? resolutionsOf(model) : RESOLUTIONS)

const TOGGLE =
  "bg-secondary text-muted-foreground aria-pressed:bg-secondary aria-pressed:text-foreground font-semibold"

export function CreateVideoPanel() {
  const router = useRouter()
  const clerk = useClerk()
  const form = useVideoStore((state) => state.form)
  const error = useVideoStore((state) => state.error)
  const preset = presetById(form.presetId)
  const real = Boolean(seedanceModel(form.model))
  const [busy, setBusy] = useState(false)
  const { isSignedIn } = useAuth()
  const loaded = useVideoStore((state) => state.loaded)

  // Ouvre la connexion et retient la demande : la vidéo part toute seule au retour.
  const signIn = () => {
    updateForm({})
    if (form.prompt.trim() || form.start) rememberLaunch(form)
    const back = window.location.href
    clerk.openSignIn({ fallbackRedirectUrl: back, signUpFallbackRedirectUrl: back })
  }

  const launch = async () => {
    // La démonstration reste ouverte à tous ; une vraie vidéo demande un compte.
    if (real && clerk.loaded && !clerk.isSignedIn) return signIn()
    setBusy(true)
    const result = await generate()
    setBusy(false)
    if (result === "started") router.push("/video/history")
    if (result === "signed-out" && !clerk.isSignedIn) signIn()
  }

  const resume = useEffectEvent(() => {
    if (!takeLaunch(form)) return
    notify("Te voilà connecté : ta vidéo est lancée")
    void launch()
  })
  useEffect(() => {
    if (!isSignedIn || !loaded) return
    const timer = setTimeout(() => resume())
    return () => clearTimeout(timer)
  }, [isSignedIn, loaded])

  return (
    <>
      <PanelTabs label="Modes vidéo" tabs={VIDEO_TABS} active="create" />

      <section
        aria-label="Effet"
        style={{ backgroundImage: preset.id === "general" ? GRADIENTS.general : preset.scene }}
        className="relative flex h-29 shrink-0 flex-col justify-end overflow-hidden rounded-xl border bg-origin-border p-3.5"
      >
        <span aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-black/65 to-transparent" />
        <LinkButton
          href="/video/presets"
          variant="overlay"
          size="sm"
          className="absolute top-2.5 right-2.5 font-semibold"
        >
          <PencilIcon />
          Changer
        </LinkButton>
        <strong className="title-caps text-primary relative text-[17px] leading-tight">{preset.name}</strong>
        <span className="relative text-[13px] text-white/85">{form.model}</span>
      </section>

      <PanelCard className="flex shrink-0 gap-2 p-2" aria-label="Images de début et de fin">
        <FrameSlot label="Image de début" image={form.start} onChange={(start) => updateForm({ start })} />
        <FrameSlot label="Image de fin" image={form.end} onChange={(end) => updateForm({ end })} />
      </PanelCard>

      <PanelCard className={error ? "border-destructive shrink-0" : "shrink-0"}>
        <label htmlFor="prompt" className="text-muted-foreground text-[13px]">
          Description
        </label>
        <Textarea
          id="prompt"
          value={form.prompt}
          onChange={(event) => updateForm({ prompt: event.target.value })}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "prompt-error" : undefined}
          placeholder="Décris ta vidéo, par exemple « une femme marche dans une ville éclairée au néon »."
          className="mt-1 mb-2 max-h-60 min-h-22 resize-none rounded-none border-0 bg-transparent p-0 leading-normal focus-visible:ring-0 aria-invalid:ring-0 md:text-sm"
        />
        <div className="flex flex-wrap gap-1.5">
          {real ? null : (
            <Toggle
              size="sm"
              pressed={form.enhance}
              onPressedChange={(enhance) => updateForm({ enhance })}
              className={TOGGLE}
            >
              <SparklesIcon className="group-aria-pressed/toggle:text-primary" />
              Texte enrichi
            </Toggle>
          )}
          <Toggle
            size="sm"
            pressed={form.sound}
            onPressedChange={(sound) => updateForm({ sound })}
            className={TOGGLE}
          >
            {form.sound ? <Volume2Icon /> : <VolumeXIcon />}
            Son
          </Toggle>
        </div>
      </PanelCard>
      {error ? (
        <p id="prompt-error" role="alert" className="text-destructive -mt-1 px-1 text-[13px] font-medium">
          {error}
        </p>
      ) : null}

      <SettingSelect
        label="Modèle"
        icon={BoxIcon}
        value={form.model}
        options={MODELS.map((model) => model.name)}
        format={(name) => (seedanceModel(name) ? name : `${name} (démo)`)}
        onChange={(model) =>
          updateForm({
            model,
            // Toutes les résolutions n’existent pas partout.
            resolution: offered(model).includes(form.resolution) ? form.resolution : "720p",
          })
        }
        className="h-12! shrink-0 px-3.5"
      />
      <div className="grid shrink-0 grid-cols-[1fr_1.12fr_1.22fr] gap-2">
        <SettingSelect
          label="Durée"
          icon={ClockIcon}
          value={form.duration}
          options={DURATIONS}
          format={(seconds) => `${seconds} s`}
          onChange={(duration) => updateForm({ duration })}
        />
        <SettingSelect
          label="Format"
          icon={RectangleHorizontalIcon}
          value={form.ratio}
          options={RATIOS}
          onChange={(ratio) => updateForm({ ratio })}
        />
        <SettingSelect
          label="Résolution"
          icon={GemIcon}
          value={form.resolution}
          options={offered(form.model)}
          onChange={(resolution) => updateForm({ resolution })}
        />
      </div>

      <p className="text-muted-foreground px-1 text-[13px]">
        {real
          ? `Génération réelle : ${priceOf(form)}.`
          : "Démonstration gratuite : aucun vrai moteur n’est appelé."}
      </p>
      <GenerateButton busy={busy} onGenerate={launch} />
    </>
  )
}
