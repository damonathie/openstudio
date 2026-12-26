import { cn } from "@/lib/utils"

// Forme d'onde décorative, toujours identique pour une même graine. progress (0 à 1) : la part déjà lue.
export function Waveform({
  seed = 1,
  bars = 56,
  progress = 0,
  className,
}: {
  seed?: number
  bars?: number
  progress?: number
  className?: string
}) {
  const path = Array.from({ length: bars }, (_, i) => {
    const level = Math.abs(Math.sin(i * 0.9 + seed) * 0.55 + Math.sin(i * 0.31 + seed * 2.1) * 0.45)
    const half = (2 + level * 16).toFixed(1)
    return `M${i * 4 + 2} ${(20 - Number(half)).toFixed(1)}v${(Number(half) * 2).toFixed(1)}`
  }).join("")
  return (
    <svg
      viewBox={`0 0 ${bars * 4} 40`}
      preserveAspectRatio="none"
      aria-hidden="true"
      className={cn("h-10", className)}
    >
      <path d={path} stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      {progress ? (
        <path
          d={path}
          className="stroke-primary"
          strokeWidth="2"
          strokeLinecap="round"
          style={{ clipPath: `inset(0 ${100 - progress * 100}% 0 0)` }}
        />
      ) : null}
    </svg>
  )
}
