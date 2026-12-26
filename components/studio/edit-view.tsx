"use client"

import { EyeIcon, SparkleIcon, UploadIcon } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { Textarea } from "@/components/ui/textarea"
import { Toggle } from "@/components/ui/toggle"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { isCropped, type Edit } from "@/lib/clip"
import type { EditTool } from "@/lib/edit-tools"
import {
  applyEdit,
  chooseOption,
  importClip,
  optionOf,
  toolOf,
  updateForm,
  useVideoStore,
} from "@/lib/video-store"

import { ClipPlayer } from "./clip-player"
import { EditToolVisual } from "./edit-tool-visual"
import { EditVideoPanel } from "./edit-video-panel"
import { Explainer } from "./explainer"
import { FileInput } from "./file-zone"
import { StageToolbar } from "./stage-toolbar"
import { Workspace } from "./workspace"

const CTA = "h-12 rounded-xl px-6 text-[15px] font-semibold"

// La vidéo de travail, avec l’outil appliqué ou telle qu’elle a été importée.
function Preview({ tool, edit }: { tool: EditTool; edit: Edit }) {
  const [original, setOriginal] = useState(false)
  return (
    <div className="flex w-full flex-col items-center gap-3">
      <ClipPlayer edit={original ? { ...edit, tool: "original" } : edit} className="max-h-[55dvh]" />
      {tool.ai ? null : (
        <Toggle pressed={original} onPressedChange={setOriginal} className="bg-secondary px-3 font-semibold">
          <EyeIcon />
          Voir l’original
        </Toggle>
      )}
    </div>
  )
}

function Options({ tool, value }: { tool: EditTool; value: string }) {
  if (!tool.options) {
    return (
      <Textarea
        aria-label="Que veux-tu changer ?"
        placeholder="Remplace le soleil par un croissant de lune"
        value={value}
        maxLength={1000}
        onChange={(event) => chooseOption(tool, event.target.value)}
        className="bg-card mt-5 min-h-18 max-w-120 resize-none p-3"
      />
    )
  }
  return (
    <ToggleGroup
      variant="outline"
      size="lg"
      value={[value]}
      onValueChange={([next]) => next && chooseOption(tool, next)}
      aria-label={`Options : ${tool.name}`}
      className="mt-5 flex-wrap justify-center"
    >
      {tool.options.map((option) => (
        <ToggleGroupItem
          key={option}
          value={option}
          className="aria-pressed:border-primary aria-pressed:text-primary px-3.5"
        >
          {option}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}

function Framing({ value }: { value: number }) {
  return (
    <div className="mt-5 flex w-full max-w-100 items-center gap-4 text-sm">
      <span id="framing" className="shrink-0">
        Partie gardée
      </span>
      <Slider
        value={[value]}
        max={100}
        onValueChange={(next) => updateForm({ framing: Number([next].flat()[0]) })}
        aria-labelledby="framing"
        className="flex-1"
      />
    </div>
  )
}

export function EditView({ toolId }: { toolId: string }) {
  const router = useRouter()
  const tool = toolOf(toolId)
  const form = useVideoStore((state) => state.form)
  // L’erreur disparaît dès que le formulaire change.
  const [failure, setFailure] = useState({ form, error: "" })
  const [busy, setBusy] = useState(false)
  const error = failure.form === form ? failure.error : ""
  const option = optionOf(tool, form)
  const edit = form.clip ? { tool: tool.id, option, framing: form.framing, clip: form.clip } : null

  return (
    <Workspace panel={<EditVideoPanel active={tool.id} />}>
      <StageToolbar active="how" howHref={`/video/edit/${tool.id}`} />
      <Explainer
        visual={
          edit ? <Preview key={edit.clip.id} tool={tool} edit={edit} /> : <EditToolVisual tool={tool.id} />
        }
        title={tool.title}
        description={tool.description}
      >
        <Options tool={tool} value={option} />
        {edit && tool.id === "reframe" && isCropped(edit) ? <Framing value={form.framing} /> : null}
        {tool.ai ? (
          <p className="text-muted-foreground mt-4 max-w-120 text-[13px]">
            Démonstration : cet outil attend un moteur d’IA. Le résultat sera ta vidéo, inchangée.
          </p>
        ) : null}
        {error ? (
          <p role="alert" className="text-destructive mt-4 text-[13px] font-medium">
            {error}
          </p>
        ) : null}
        {edit ? (
          <Button
            variant="cta"
            className={`${CTA} mt-5`}
            disabled={busy}
            onClick={async () => {
              setBusy(true)
              const problem = await applyEdit(tool)
              setBusy(false)
              if (problem) setFailure({ form, error: problem })
              else router.push("/video/history")
            }}
          >
            {tool.name} la vidéo
            <SparkleIcon className="size-3.5 fill-current" />
          </Button>
        ) : (
          <div className="focus-within:ring-ring/60 relative mt-5 rounded-xl focus-within:ring-3">
            <Button variant="cta" className={CTA} tabIndex={-1} aria-hidden="true">
              <UploadIcon />
              {busy ? "Lecture du fichier…" : "Choisir une vidéo"}
            </Button>
            <FileInput
              label="Choisir une vidéo"
              accept="video/*"
              disabled={busy}
              onFile={importClip}
              onReading={setBusy}
            />
          </div>
        )}
      </Explainer>
    </Workspace>
  )
}
