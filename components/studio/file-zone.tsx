"use client"

import { FilmIcon, XIcon, type LucideIcon } from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"

import { PanelCard } from "./workspace"

// Import d’un fichier audio ou vidéo dans la colonne de réglages : la zone d’import, puis le fichier choisi.
export function FileZone({
  icon: Icon,
  title,
  hint,
  accept,
  file,
  onFile,
  onRemove,
}: {
  icon: LucideIcon
  title: string
  hint: string
  accept: string
  file: { name: string; detail: string } | null
  onFile: (file: File | undefined) => Promise<void>
  onRemove: () => void
}) {
  const [reading, setReading] = useState(false)
  if (file) {
    return (
      <PanelCard className="flex shrink-0 items-center gap-3 p-3" aria-label="Fichier importé">
        <span className="bg-primary text-primary-foreground grid size-10 shrink-0 place-items-center rounded-lg">
          <Icon className="size-5" />
        </span>
        <span className="min-w-0 flex-1 leading-snug">
          <span className="block truncate text-sm font-semibold">{file.name}</span>
          <span className="text-muted-foreground block text-[13px]">{file.detail}</span>
        </span>
        <Button variant="ghost" size="icon-lg" aria-label="Retirer le fichier" onClick={onRemove}>
          <XIcon />
        </Button>
      </PanelCard>
    )
  }
  return (
    <PanelCard className="shrink-0 p-2">
      <div className="focus-within:ring-ring/60 relative flex h-20 w-full items-center gap-3 rounded-lg border border-dashed border-white/12 bg-white/[0.025] px-3.5 leading-snug focus-within:ring-3 hover:bg-white/5">
        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-white/7">
          <FilmIcon className="size-5" />
        </span>
        <span>
          <span className="block text-sm font-semibold">{reading ? "Lecture du fichier…" : title}</span>
          <span className="text-muted-foreground block text-[13px]">{hint}</span>
        </span>
        <FileInput label={title} accept={accept} disabled={reading} onFile={onFile} onReading={setReading} />
      </div>
    </PanelCard>
  )
}

// Champ de fichier invisible, à poser sur un élément en position relative.
export function FileInput({
  label,
  accept,
  disabled,
  onFile,
  onReading,
}: {
  label: string
  accept: string
  disabled: boolean
  onFile: (file: File | undefined) => Promise<void>
  onReading: (reading: boolean) => void
}) {
  return (
    <input
      type="file"
      accept={accept}
      aria-label={label}
      disabled={disabled}
      className="absolute inset-0 size-full cursor-pointer opacity-0"
      onChange={async (event) => {
        const input = event.currentTarget
        onReading(true)
        await onFile(input.files?.[0])
        onReading(false)
        input.value = ""
      }}
    />
  )
}
