"use client"

import { readImage } from "@/lib/picture"

// Champ de fichier invisible, à poser sur une zone d’import en position relative.
export function ImageInput({ label, onImage }: { label: string; onImage: (image: string) => void }) {
  return (
    <input
      type="file"
      accept="image/*"
      aria-label={label}
      className="absolute inset-0 size-full cursor-pointer opacity-0"
      onChange={async (event) => {
        const input = event.currentTarget
        const image = await readImage(input.files?.[0])
        input.value = ""
        if (image) onImage(image)
      }}
    />
  )
}
