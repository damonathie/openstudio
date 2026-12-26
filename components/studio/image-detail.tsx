"use client"

import { ClapperboardIcon, ImageIcon, RepeatIcon } from "lucide-react"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { madeOn } from "@/lib/creation-store"
import {
  recreateImage,
  removeImage,
  toggleFavoriteImage,
  updateImageForm,
  type GeneratedImage,
} from "@/lib/image-store"
import { notify } from "@/lib/notice"
import { drawPicture, ratioOf } from "@/lib/picture"
import { updateForm } from "@/lib/video-store"

import { DetailActions } from "./detail-actions"
import { DetailSheet } from "./detail-sheet"
import { downloadPicture } from "@/lib/download-picture"
import { PictureView } from "./picture-view"

const UNREADABLE = "Cette image ne peut pas être préparée"

export function ImageDetail({
  image,
  now,
  onClose,
}: {
  image: GeneratedImage
  now: number
  onClose: () => void
}) {
  const router = useRouter()

  // L’image telle qu’elle est affichée, prête à servir ailleurs.
  const finished = async () => (await drawPicture(image, 1280)).toDataURL("image/webp", 0.85)

  async function animate() {
    try {
      const start = await finished()
      // La vidéo ne connaît pas le format 3:4 : le plus proche est 9:16.
      updateForm({ start, prompt: image.prompt, ratio: image.ratio === "3:4" ? "9:16" : image.ratio })
      notify("Image de début ajoutée : choisis un effet")
      onClose()
      router.push("/video")
    } catch {
      notify(UNREADABLE)
    }
  }

  async function reuse() {
    try {
      updateImageForm({ reference: await finished() })
      notify("Image de référence ajoutée")
      onClose()
    } catch {
      notify(UNREADABLE)
    }
  }

  return (
    <DetailSheet
      title="Fiche de l’image"
      author={image.example ? "OpenStudio" : "Toi"}
      origin={image.example ? "Image d’exemple" : "Gardée sur cet appareil"}
      prompt={image.prompt}
      noPrompt="Créée à partir d’une image de référence, sans description."
      facts={[
        ["Sujet", image.subject],
        ["Format", image.ratio],
        ["Création", madeOn(image.createdAt, now)],
      ]}
      onClose={onClose}
      actions={
        <>
          <Button variant="cta" className="col-span-2 h-11.5 rounded-xl font-semibold" onClick={animate}>
            <ClapperboardIcon />
            Animer en vidéo
          </Button>
          <Button
            variant="secondary"
            className="h-11 rounded-xl font-semibold"
            onClick={() => {
              recreateImage(image)
              notify("Réglages repris : modifie-les ou relance")
              onClose()
            }}
          >
            <RepeatIcon />
            Recréer
          </Button>
          <Button variant="secondary" className="h-11 rounded-xl font-semibold" onClick={reuse}>
            <ImageIcon />
            Référence
          </Button>
          <DetailActions
            what="image"
            favorite={image.favorite}
            onDownload={() => downloadPicture(image, image.prompt)}
            onFavorite={() => toggleFavoriteImage(image.id)}
            onDelete={() => {
              onClose()
              removeImage(image.id, "Image supprimée")
            }}
          />
        </>
      }
    >
      <div
        style={{
          aspectRatio: ratioOf(image.ratio),
          width: `min(100%, calc((100dvh - 5rem) * ${ratioOf(image.ratio)}))`,
        }}
      >
        <PictureView
          picture={image}
          alt={image.prompt || "Image sans description"}
          className="size-full rounded-xl"
        />
      </div>
    </DetailSheet>
  )
}
