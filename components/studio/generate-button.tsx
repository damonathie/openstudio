import { SparkleIcon } from "lucide-react"

import { cn } from "@/lib/utils"

import { LinkButton } from "./link-button"

export function GenerateButton({
  href,
  credits,
  className,
}: {
  href: string
  credits?: number
  className?: string
}) {
  return (
    <LinkButton
      href={href}
      variant="cta"
      className={cn("h-12.5 shrink-0 gap-3 rounded-xl text-[15px] font-semibold", className)}
    >
      Générer
      <span className="flex items-center gap-1">
        <SparkleIcon className="size-3.5 fill-current" />
        {credits ? (
          <>
            {credits}
            <span className="sr-only">crédits</span>
          </>
        ) : null}
      </span>
    </LinkButton>
  )
}
