"use client"

import { DownloadIcon, HeartIcon, Trash2Icon, XIcon } from "lucide-react"

import ConfirmDialog from "@/components/ConfirmDialog"
import { Button } from "@/components/ui/button"

// Dernière rangée d’une fiche : télécharger, favori, supprimer.
export function DetailActions({
  what,
  inAccount = false,
  favorite,
  preparing,
  onDownload,
  onFavorite,
  onDelete,
}: {
  what: "vidéo" | "image"
  // Gardée dans le compte, et pas seulement sur cet appareil.
  inAccount?: boolean
  favorite: boolean
  // Avancement de la préparation du fichier, en %. Le bouton sert alors à l’arrêter.
  preparing?: number
  onDownload: () => void
  onFavorite: () => void
  onDelete: () => void
}) {
  return (
    <div className="col-span-2 flex gap-2">
      <Button variant="secondary" className="h-11 flex-1 rounded-xl font-semibold" onClick={onDownload}>
        {preparing === undefined ? <DownloadIcon /> : <XIcon />}
        {preparing === undefined ? "Télécharger" : `Annuler (${preparing} %)`}
      </Button>
      <Button
        variant="secondary"
        className="size-11 rounded-xl"
        aria-label="Favori"
        aria-pressed={favorite}
        onClick={onFavorite}
      >
        <HeartIcon className={favorite ? "fill-primary text-primary" : undefined} />
      </Button>
      <ConfirmDialog
        trigger={
          <Button variant="secondary" className="size-11 rounded-xl" aria-label="Supprimer">
            <Trash2Icon />
          </Button>
        }
        title={`Supprimer cette ${what} ?`}
        description={`Elle sera effacée définitivement de ${inAccount ? "ton compte et de tous tes appareils" : "cet appareil"}.`}
        confirmLabel={`Supprimer ${what === "image" ? "l’image" : "la vidéo"}`}
        onConfirm={onDelete}
      />
    </div>
  )
}
