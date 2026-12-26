"use client"

import { ImageIcon } from "lucide-react"
import { useEffect } from "react"

import { notify } from "@/lib/notice"
import { pastedImage, readImage } from "@/lib/picture"
import { GRADIENTS } from "@/lib/studio"
import { updateForm, useVideoStore } from "@/lib/video-store"

import { ImageInput } from "./image-input"

const setStart = (start: string) => {
  updateForm({ start })
  notify("Image de début ajoutée")
}

// Première étape du mode d’emploi : l’image importée, ou collée n’importe où sur la page, devient l’image de début.
export function UploadStep() {
  const start = useVideoStore((state) => state.form.start)

  useEffect(() => {
    const paste = async (event: ClipboardEvent) => {
      const file = pastedImage(event.clipboardData)
      const image = file ? await readImage(file) : null
      if (image) setStart(image)
    }
    window.addEventListener("paste", paste)
    return () => window.removeEventListener("paste", paste)
  }, [])

  return (
    <div className="bg-card focus-within:ring-ring/60 relative flex size-full flex-col items-center justify-center gap-1 overflow-hidden rounded-2xl border border-dashed border-white/15 pb-4 focus-within:ring-3 hover:bg-white/8">
      <ImageIcon className="mb-1.5 size-6" />
      <span className="title-caps text-[15px]">{start ? "Change d’image" : "Importe une image"}</span>
      <span className="text-muted-foreground text-xs">ou colle-la directement</span>
      <span
        aria-hidden="true"
        style={{ backgroundImage: start ? `url("${start}")` : GRADIENTS.upload }}
        className="border-primary absolute -bottom-12 left-5 h-22 w-33 -rotate-6 rounded-lg border-2 bg-cover bg-center"
      />
      <ImageInput label="Importer une image de début" onImage={setStart} />
    </div>
  )
}
