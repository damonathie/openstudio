import { CreateVideoPanel } from "@/components/studio/create-video-panel"
import { PresetPicker } from "@/components/studio/preset-picker"
import { Workspace } from "@/components/studio/workspace"

export const metadata = { title: "Effets" }

export default function PresetsPage() {
  return (
    <Workspace stageFirst panel={<CreateVideoPanel />}>
      <h1 className="sr-only">Choisir un effet</h1>
      <PresetPicker />
    </Workspace>
  )
}
