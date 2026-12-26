"use client"

import { CopyIcon, XIcon } from "lucide-react"
import { useRef } from "react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { copyText } from "@/lib/copy-text"

import { Notice } from "./notice"
import { PanelCard } from "./workspace"

// Fiche plein écran d’une création : le visuel, sa description, ses réglages et les actions (actions).
export function DetailSheet({
  title,
  author,
  origin,
  prompt,
  noPrompt,
  facts,
  actions,
  onClose,
  children,
}: {
  title: string
  author: string
  origin: string
  prompt: string
  noPrompt: string
  facts: [label: string, value: string][]
  actions: React.ReactNode
  onClose: () => void
  children: React.ReactNode
}) {
  const popup = useRef<HTMLDivElement>(null)
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        ref={popup}
        initialFocus={popup}
        showCloseButton={false}
        overlayClassName="bg-transparent supports-backdrop-filter:backdrop-blur-none"
        className="top-0 left-0 flex h-dvh w-full max-w-none translate-x-0 translate-y-0 flex-col gap-0 overflow-y-auto rounded-none bg-black/75 p-0 ring-0 sm:max-w-none lg:flex-row lg:overflow-hidden"
      >
        <DialogTitle className="sr-only">{title}</DialogTitle>
        <div className="flex min-w-0 items-center justify-center p-4 lg:flex-1 lg:p-10">{children}</div>
        <aside className="bg-surface flex flex-1 flex-col gap-4 border-l p-4 lg:w-84 lg:flex-none lg:overflow-y-auto">
          <div className="flex items-center gap-2.5">
            <Avatar size="lg" className="size-9">
              <AvatarFallback className="bg-linear-to-br from-[#d6f56a] to-[#9ed052]" />
            </Avatar>
            <div className="leading-tight">
              <strong className="block text-sm font-semibold">{author}</strong>
              <span className="text-muted-foreground text-xs">{origin}</span>
            </div>
            <DialogClose
              render={<Button variant="ghost" size="icon-lg" className="ml-auto" aria-label="Fermer" />}
            >
              <XIcon />
            </DialogClose>
          </div>

          <PanelCard className="p-3.5">
            <div className="mb-1.5 flex items-center justify-between">
              <h2 className="text-muted-foreground text-xs font-medium tracking-wider">DESCRIPTION</h2>
              {prompt ? (
                <Button
                  variant="ghost"
                  size="sm"
                  className="-mr-2"
                  onClick={() => copyText(prompt, "Description copiée")}
                >
                  <CopyIcon />
                  Copier
                </Button>
              ) : null}
            </div>
            <DialogDescription className="text-foreground leading-normal break-words">
              {prompt || noPrompt}
            </DialogDescription>
          </PanelCard>

          <PanelCard className="px-3.5 py-0">
            <dl className="divide-y">
              {facts.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 py-2.5">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
          </PanelCard>

          <div className="mt-auto grid grid-cols-2 gap-2">{actions}</div>
        </aside>
        <Notice spokenOnly />
      </DialogContent>
    </Dialog>
  )
}
