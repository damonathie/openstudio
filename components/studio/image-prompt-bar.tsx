"use client"

import { ImagePlusIcon, XIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { generateImages, updateImageForm, useImageStore } from "@/lib/image-store"
import { COUNTS, IMAGE_RATIOS, SUBJECTS } from "@/lib/images"
import { pastedImage, readImage } from "@/lib/picture"

import { GenerateButton } from "./generate-button"
import { ImageInput } from "./image-input"

function Setting({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: string
  options: string[]
  onChange: (value: string) => void
}) {
  return (
    <ToggleGroup
      size="sm"
      spacing={1}
      value={[value]}
      onValueChange={([next]) => next && onChange(next)}
      aria-label={label}
      className="rounded-lg bg-black/30 p-0.5"
    >
      {options.map((option) => (
        <ToggleGroupItem
          key={option}
          value={option}
          className="text-muted-foreground aria-pressed:text-foreground"
        >
          {option}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}

function Reference({ image }: { image: string }) {
  if (image) {
    return (
      <div className="relative size-14 shrink-0 overflow-hidden rounded-lg">
        <img src={image} alt="Image de référence" className="size-full object-cover" />
        <Button
          variant="overlay"
          size="icon-xs"
          className="absolute top-0.5 right-0.5"
          aria-label="Retirer l’image de référence"
          onClick={() => updateImageForm({ reference: "" })}
        >
          <XIcon />
        </Button>
      </div>
    )
  }
  return (
    <div className="bg-secondary focus-within:ring-ring/60 relative grid size-9 shrink-0 place-items-center rounded-lg focus-within:ring-3 hover:bg-white/12">
      <ImagePlusIcon className="size-4" />
      <ImageInput
        label="Ajouter une image de référence"
        onImage={(reference) => updateImageForm({ reference })}
      />
    </div>
  )
}

// Barre de création, posée au bas de la galerie.
export function ImagePromptBar({ onGenerated }: { onGenerated: () => void }) {
  const form = useImageStore((state) => state.form)
  const error = useImageStore((state) => state.error)
  return (
    <section
      aria-label="Nouvelle image"
      className="bg-card/95 sticky bottom-4 z-10 mx-auto flex w-full max-w-230 flex-col gap-3 rounded-2xl border p-3 shadow-2xl shadow-black/60 backdrop-blur-md max-md:static max-md:order-first md:flex-row md:items-end"
    >
      <div className="min-w-0 flex-1">
        <div className="flex gap-2">
          <Reference image={form.reference} />
          <Textarea
            value={form.prompt}
            onChange={(event) => updateImageForm({ prompt: event.target.value })}
            onPaste={async (event) => {
              const file = pastedImage(event.clipboardData)
              if (!file) return
              event.preventDefault()
              const reference = await readImage(file)
              if (reference) updateImageForm({ reference })
            }}
            aria-label="Décris ton image"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "image-error" : undefined}
            placeholder="Une potière façonne un vase dans une cour ombragée"
            className="max-h-40 min-h-14 flex-1 resize-none border-0 bg-transparent px-1 py-1.5 focus-visible:ring-0 aria-invalid:ring-0 md:text-[15px]"
          />
        </div>
        {error ? (
          <p id="image-error" role="alert" className="text-destructive px-1 text-[13px] font-medium">
            {error}
          </p>
        ) : null}
        <div className="mt-1 flex flex-wrap gap-x-3 gap-y-2">
          <Setting
            label="Sujet"
            value={form.subject}
            options={SUBJECTS}
            onChange={(subject) => updateImageForm({ subject })}
          />
          <Setting
            label="Format"
            value={form.ratio}
            options={IMAGE_RATIOS}
            onChange={(ratio) => updateImageForm({ ratio })}
          />
          <Setting
            label="Nombre d’images"
            value={String(form.count)}
            options={COUNTS.map(String)}
            onChange={(count) => updateImageForm({ count: Number(count) })}
          />
        </div>
      </div>
      <GenerateButton onGenerate={() => generateImages() && onGenerated()} className="md:w-40" />
    </section>
  )
}
