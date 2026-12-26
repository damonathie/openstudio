import { UploadIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import type { EditTool } from "@/lib/edit-tools"

import { EditToolVisual } from "./edit-tool-visual"
import { EditVideoPanel } from "./edit-video-panel"
import { Explainer } from "./explainer"
import { StageToolbar } from "./stage-toolbar"
import { Workspace } from "./workspace"

export function EditView({ tool }: { tool: EditTool }) {
  return (
    <Workspace panel={<EditVideoPanel active={tool.id} />}>
      <StageToolbar active="how" howHref="/video/edit" />
      <Explainer visual={<EditToolVisual tool={tool.id} />} title={tool.title} description={tool.description}>
        {tool.options ? (
          <ToggleGroup
            key={tool.id}
            variant="outline"
            size="lg"
            defaultValue={[tool.options[0]]}
            aria-label={`Options : ${tool.name}`}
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
        ) : (
          <Textarea
            aria-label="Que veux-tu changer ?"
            placeholder="Remplace le soleil par un croissant de lune"
            className="bg-card mt-5 min-h-18 max-w-120 resize-none p-3"
          />
        )}
        <Button variant="cta" className="mt-5 h-12 rounded-xl px-6 text-[15px] font-semibold">
          <UploadIcon />
          Choisir une vidéo
        </Button>
      </Explainer>
    </Workspace>
  )
}
