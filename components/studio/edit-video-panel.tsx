"use client"

import { FilmIcon } from "lucide-react"
import Link from "next/link"

import { EDIT_TOOLS } from "@/lib/edit-tools"
import { VIDEO_HINT } from "@/lib/clip"
import { cn } from "@/lib/utils"
import { importClip, updateForm, useVideoStore } from "@/lib/video-store"

import { FileZone } from "./file-zone"
import { PanelTabs, VIDEO_TABS } from "./panel-tabs"
import { NewBadge } from "./specs"
import { PanelCard } from "./workspace"

export function EditVideoPanel({ active }: { active: string }) {
  const clip = useVideoStore((state) => state.form.clip)
  return (
    <>
      <PanelTabs label="Modes vidéo" tabs={VIDEO_TABS} active="edit" />

      <FileZone
        icon={FilmIcon}
        title="Ajoute ta vidéo"
        hint={VIDEO_HINT}
        accept="video/*"
        file={
          clip && {
            name: clip.name,
            detail: `${Math.max(1, Math.round(clip.duration))} s · ${clip.width} × ${clip.height}`,
          }
        }
        onFile={importClip}
        onRemove={() => updateForm({ clip: null })}
      />

      <PanelCard className="p-1.5" aria-label="Outils de modification">
        <ul className="flex flex-col gap-0.5">
          {EDIT_TOOLS.map(({ id, name, summary, icon: Icon, isNew }) => (
            <li key={id}>
              <Link
                href={`/video/edit/${id}`}
                aria-current={id === active ? "page" : undefined}
                className={cn(
                  "focus-visible:ring-ring/60 flex items-center gap-3 rounded-lg p-2 transition-colors outline-none hover:bg-white/5 focus-visible:ring-3",
                  id === active && "bg-white/8 hover:bg-white/8"
                )}
              >
                <span
                  className={cn(
                    "grid size-10 shrink-0 place-items-center rounded-lg bg-white/7",
                    id === active && "bg-primary text-primary-foreground"
                  )}
                >
                  <Icon className="size-[18px]" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold">{name}</span>
                  <span className="text-muted-foreground block truncate text-[13px]">{summary}</span>
                </span>
                {isNew ? <NewBadge /> : null}
              </Link>
            </li>
          ))}
        </ul>
      </PanelCard>
    </>
  )
}
