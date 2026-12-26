import type { Picture } from "@/lib/picture"
import { cn } from "@/lib/utils"

// Affiche une image avec son cadrage et ses couleurs. La taille vient du parent.
export function PictureView({
  picture: { src, filter, zoom = 1, x = 50, y = 50 },
  alt,
  className,
}: {
  picture: Picture
  alt: string
  className?: string
}) {
  return (
    <span className={cn("block overflow-hidden", className)}>
      <img
        loading="lazy"
        src={src}
        alt={alt}
        className="size-full object-cover"
        style={{
          filter,
          objectPosition: `${x}% ${y}%`,
          transformOrigin: `${x}% ${y}%`,
          transform: zoom === 1 ? undefined : `scale(${zoom})`,
        }}
      />
    </span>
  )
}
