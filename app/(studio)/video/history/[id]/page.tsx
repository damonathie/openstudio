import { Suspense } from "react"

import { HistoryView } from "@/components/studio/history-view"
import { VideoDetail } from "@/components/studio/video-detail"

type Props = { params: Promise<{ id: string }> }

export const metadata = { title: "Fiche de la vidéo" }

// Les autres vidéos n’existent que dans le navigateur : elles sont cherchées à l’affichage.
export function generateStaticParams() {
  return [{ id: "sailboat" }]
}

async function Detail({ params }: Props) {
  const { id } = await params
  return <VideoDetail id={id} />
}

export default function VideoDetailPage({ params }: Props) {
  return (
    <>
      <HistoryView />
      <Suspense>
        <Detail params={params} />
      </Suspense>
    </>
  )
}
