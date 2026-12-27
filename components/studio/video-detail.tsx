"use client"

import { ImageIcon, RepeatIcon, WandSparklesIcon } from "lucide-react"
import { useRouter } from "next/navigation"
import { useEffect } from "react"

import { Button } from "@/components/ui/button"
import { isReady, madeOn } from "@/lib/creation-store"
import { downloadVideo, useClipExport } from "@/lib/clip-export"
import { notify } from "@/lib/notice"
import { presetById } from "@/lib/studio"
import {
  asIs,
  editVideo,
  recreate,
  removeVideo,
  toggleFavorite,
  updateForm,
  useVideoStore,
} from "@/lib/video-store"

import { ClipPlayer } from "./clip-player"
import { DetailActions } from "./detail-actions"
import { DetailSheet } from "./detail-sheet"
import { VideoPlayer } from "./video-player"

const HISTORY = "/video/history"

export function VideoDetail({ id }: { id: string }) {
  const router = useRouter()
  const { loaded, now, items } = useVideoStore((state) => state)
  const exporting = useClipExport()
  const video = items.find((item) => item.id === id && isReady(item, now))
  const missing = loaded && !video

  // Vidéo supprimée, inconnue ou pas encore prête : retour à l’historique.
  useEffect(() => {
    if (missing) router.replace(HISTORY)
  }, [missing, router])

  if (!loaded || !video) return null
  const { edit, clip } = video
  const shown = edit ?? (clip && asIs(clip))
  return (
    <DetailSheet
      title="Fiche de la vidéo"
      author={video.author ?? "Toi"}
      origin={
        video.author
          ? "Vidéo d’exemple"
          : video.job?.id
            ? "Gardée dans ton compte"
            : "Gardée sur cet appareil"
      }
      prompt={video.prompt}
      noPrompt="Créée à partir d’une image, sans description."
      facts={[
        ...((edit
          ? [
              ["Outil", video.model],
              ["Fichier", edit.clip.name],
            ]
          : [
              ["Modèle", video.model],
              ["Effet", presetById(video.presetId).name],
            ]) as [string, string][]),
        ["Durée", `${video.duration} s`],
        ["Résolution", `${video.resolution} · ${video.ratio}`],
        ["Création", madeOn(video.createdAt, now)],
      ]}
      onClose={() => router.push(HISTORY)}
      actions={
        <>
          <Button
            variant="cta"
            className={
              video.start ? "h-11.5 rounded-xl font-semibold" : "col-span-2 h-11.5 rounded-xl font-semibold"
            }
            onClick={() => {
              recreate(video)
              notify("Réglages repris : modifie-les ou relance")
              router.push(edit ? `/video/edit/${edit.tool}` : "/video")
            }}
          >
            <RepeatIcon />
            Recréer
          </Button>
          {video.start ? (
            <Button
              variant="secondary"
              className="h-11.5 rounded-xl font-semibold"
              onClick={() => {
                updateForm({ start: video.start })
                notify("Image de début ajoutée")
                router.push("/video")
              }}
            >
              <ImageIcon />
              Référence
            </Button>
          ) : null}
          {clip ? (
            <Button
              variant="secondary"
              className="col-span-2 h-11 rounded-xl font-semibold"
              onClick={() => {
                editVideo(video)
                router.push("/video/edit/relight")
              }}
            >
              <WandSparklesIcon />
              Modifier cette vidéo
            </Button>
          ) : null}
          <DetailActions
            what="vidéo"
            inAccount={Boolean(video.job?.id)}
            favorite={video.favorite}
            preparing={exporting.id === video.id ? exporting.progress : undefined}
            onDownload={() => downloadVideo(video)}
            onFavorite={() => toggleFavorite(video.id)}
            onDelete={() => {
              router.push(HISTORY)
              removeVideo(video.id, "Vidéo supprimée")
            }}
          />
        </>
      }
    >
      {shown ? <ClipPlayer key={video.id} edit={shown} /> : <VideoPlayer key={video.id} video={video} />}
    </DetailSheet>
  )
}
