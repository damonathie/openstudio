import { SparkleIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { LinkButton } from "./link-button"

// Avec href, le bouton mène à un écran ; avec onGenerate, il lance l’action.
export function GenerateButton({
  href,
  onGenerate,
  busy = false,
  className,
}: {
  href?: string
  onGenerate?: () => void
  // Demande en cours d’envoi.
  busy?: boolean
  className?: string
}) {
  const style = cn("h-12.5 shrink-0 gap-3 rounded-xl text-[15px] font-semibold", className)
  const content = (
    <>
      {busy ? "Envoi…" : "Générer"}
      <SparkleIcon className="size-3.5 fill-current" />
    </>
  )
  return href ? (
    <LinkButton href={href} variant="cta" className={style}>
      {content}
    </LinkButton>
  ) : (
    <Button variant="cta" className={style} disabled={busy} onClick={onGenerate}>
      {content}
    </Button>
  )
}
