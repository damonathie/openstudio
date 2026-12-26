import { notFound } from "next/navigation"

import { HistoryView } from "@/components/studio/history-view"
import { VideoDetail } from "@/components/studio/video-detail"
import { VIDEOS } from "@/lib/studio"

export const metadata = { title: "Fiche de la vidéo" }

export function generateStaticParams() {
  return VIDEOS.map(({ id }) => ({ id }))
}

export default async function VideoDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const video = VIDEOS.find((v) => v.id === id)
  if (!video) notFound()

  return (
    <>
      <HistoryView />
      <VideoDetail video={video} />
    </>
  )
}
