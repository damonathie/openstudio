import { BookOpenIcon, FolderIcon } from "lucide-react"

import { LinkButton } from "./link-button"

// Barre au-dessus de la scène : historique ou explication, puis les réglages d'affichage éventuels.
export function StageToolbar({
  active,
  historyHref = "/video/history",
  howHref = "/video",
  children,
}: {
  active: "history" | "how"
  historyHref?: string
  howHref?: string
  children?: React.ReactNode
}) {
  const tabs = [
    { id: "history", label: "Historique", href: historyHref, icon: FolderIcon },
    { id: "how", label: "Mode d’emploi", href: howHref, icon: BookOpenIcon },
  ]
  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
      <nav aria-label="Vues" className="flex gap-1">
        {tabs.map(({ id, label, href, icon: Icon }) => (
          <LinkButton
            key={id}
            href={href}
            aria-current={id === active ? "page" : undefined}
            variant={id === active ? "secondary" : "ghost"}
            className={id === active ? "px-3 font-semibold" : "text-muted-foreground px-3"}
          >
            <Icon />
            {label}
          </LinkButton>
        ))}
      </nav>
      {children}
    </div>
  )
}
