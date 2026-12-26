import { cn } from "@/lib/utils"

// Mise en page des écrans de création : réglages à gauche, scène à droite.
// Sur grand écran, chaque colonne défile séparément ; sur mobile, elles s'empilent.
// stageFirst : sur mobile, montrer la scène avant les réglages.
export function Workspace({
  panel,
  stageFirst = false,
  children,
}: {
  panel: React.ReactNode
  stageFirst?: boolean
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 px-4 pb-3 lg:flex-row lg:pr-3">
      <aside aria-label="Réglages" className="flex shrink-0 flex-col gap-2.5 lg:w-80 lg:overflow-y-auto">
        {panel}
      </aside>
      <main
        className={cn(
          "bg-surface min-w-0 flex-1 rounded-xl p-3 sm:p-4 lg:overflow-y-auto",
          stageFirst && "max-lg:order-first"
        )}
      >
        {children}
      </main>
    </div>
  )
}

// Bloc de la colonne de réglages.
export function PanelCard({ className, ...props }: React.ComponentProps<"section">) {
  return <section className={cn("bg-card rounded-xl border p-3", className)} {...props} />
}
