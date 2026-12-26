"use client"

import Link from "next/link"

import { posterOf, type Preset } from "@/lib/studio"
import { cn } from "@/lib/utils"
import { updateForm } from "@/lib/video-store"

// Choisir un effet l’applique au formulaire et ouvre l’écran de création.
export function PresetCard({
  preset,
  selected = false,
  className,
}: {
  preset: Preset
  selected?: boolean
  className?: string
}) {
  return (
    <Link
      href="/video"
      onClick={() => updateForm({ presetId: preset.id })}
      aria-current={selected || undefined}
      style={{ backgroundImage: posterOf(preset) }}
      className={cn(
        "title-caps focus-visible:ring-ring/60 flex aspect-[199/270] items-end rounded-xl p-3.5 text-base text-white transition-[filter] outline-none hover:brightness-110 focus-visible:ring-3",
        selected && "text-primary ring-primary ring-2 ring-inset",
        className
      )}
    >
      {preset.name}
    </Link>
  )
}
