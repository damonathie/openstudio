"use client"

import { useNotice } from "@/lib/notice"

// Message bref en haut de l’écran, annoncé aux lecteurs d’écran.
// spokenOnly : à placer dans une fenêtre, qui masque le reste de la page aux lecteurs d’écran.
export function Notice({ spokenOnly = false }: { spokenOnly?: boolean }) {
  const notice = useNotice()
  return (
    <div
      role="status"
      className={
        spokenOnly ? "sr-only" : "pointer-events-none fixed inset-x-4 top-3 z-60 flex justify-center"
      }
    >
      {notice ? (
        <span className="bg-foreground text-background rounded-xl px-4 py-2.5 text-sm font-medium shadow-xl shadow-black/50">
          {notice}
        </span>
      ) : null}
    </div>
  )
}
