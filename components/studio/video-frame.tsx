import { cn } from "@/lib/utils"
import { sceneOf, type Video } from "@/lib/video-store"
import { presetById, type Motion } from "@/lib/studio"

// Position de la caméra selon l’avancement (de 0 à 1).
const MOTIONS: Record<Motion, (t: number) => string> = {
  push: (t) => `scale(${1 + 0.3 * t})`,
  pull: (t) => `scale(${1.3 - 0.3 * t})`,
  pan: (t) => `scale(1.25) translateX(${8 - 16 * t}%)`,
  rise: (t) => `scale(1.25) translateY(${-8 + 16 * t}%)`,
  orbit: (t) => `perspective(900px) scale(1.35) rotateY(${-13 + 26 * t}deg)`,
  shake: (t) => `scale(1.15) translate(${2.2 * Math.sin(t * 38)}%, ${1.6 * Math.sin(t * 51)}%)`,
}

// L’image d’une vidéo simulée, au bon format dans un cadre 16:9.
export function VideoFrame({
  video,
  progress = 0,
  className,
  children,
}: {
  video: Video
  progress?: number
  className?: string
  children?: React.ReactNode
}) {
  const [width, height] = video.ratio.split(":").map(Number)
  return (
    <div
      className={cn(
        "relative flex aspect-video justify-center overflow-hidden rounded-xl bg-black",
        className
      )}
    >
      <div className="relative h-full overflow-hidden" style={{ aspectRatio: `${width} / ${height}` }}>
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: sceneOf(video),
            transform: progress ? MOTIONS[presetById(video.presetId).motion](progress) : undefined,
          }}
        />
        {/* L’image de fin apparaît sur le dernier quart. */}
        {video.end && progress > 0.75 ? (
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url("${video.end}")`, opacity: (progress - 0.75) * 4 }}
          />
        ) : null}
      </div>
      {children}
    </div>
  )
}
