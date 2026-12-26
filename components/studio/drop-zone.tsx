import type { LucideIcon } from "lucide-react"

import { PanelCard } from "./workspace"

// Zone d'import de la colonne de réglages.
export function DropZone({ icon: Icon, title, hint }: { icon: LucideIcon; title: string; hint: string }) {
  return (
    <PanelCard className="shrink-0 p-2" aria-label={title}>
      <button
        type="button"
        className="focus-visible:ring-ring/60 flex h-20 w-full items-center gap-3 rounded-lg border border-dashed border-white/12 bg-white/[0.025] px-3.5 text-left leading-snug outline-none hover:bg-white/5 focus-visible:ring-3"
      >
        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-white/7">
          <Icon className="size-5" />
        </span>
        <span>
          <span className="block text-sm font-semibold">{title}</span>
          <span className="text-muted-foreground block text-[13px]">{hint}</span>
        </span>
      </button>
    </PanelCard>
  )
}
