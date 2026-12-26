import Link from "next/link"

import { cn } from "@/lib/utils"

export const VIDEO_TABS = [
  { id: "create", label: "Créer", href: "/video" },
  { id: "edit", label: "Modifier", href: "/video/edit" },
]

// Onglets de la colonne de réglages. Chaque onglet est un écran, donc un lien.
export function PanelTabs({
  label,
  tabs,
  active,
}: {
  label: string
  tabs: { id: string; label: string; href: string }[]
  active: string
}) {
  return (
    <nav aria-label={label} className="flex h-9 shrink-0 gap-5 border-b">
      {tabs.map((tab) => (
        <Link
          key={tab.id}
          href={tab.href}
          aria-current={tab.id === active ? "page" : undefined}
          className={cn(
            "focus-visible:ring-ring/60 -mb-px flex items-center rounded-t-sm border-b-2 text-sm whitespace-nowrap transition-colors outline-none focus-visible:ring-3",
            tab.id === active
              ? "border-primary font-semibold"
              : "text-muted-foreground hover:text-foreground border-transparent font-medium"
          )}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  )
}
