import { AUDIO_TABS, EXPLAINERS, type AudioMode } from "@/lib/audio"

import { AudioPanel } from "./audio-panel"
import { AudioVisual } from "./audio-visual"
import { Explainer } from "./explainer"
import { StageToolbar } from "./stage-toolbar"
import { Workspace } from "./workspace"

export function AudioView({ mode }: { mode: AudioMode }) {
  return (
    <Workspace panel={<AudioPanel mode={mode} />}>
      <StageToolbar
        active="how"
        historyHref="/audio/history"
        howHref={AUDIO_TABS.find((tab) => tab.id === mode)!.href}
      />
      <Explainer visual={<AudioVisual mode={mode} />} {...EXPLAINERS[mode]} />
    </Workspace>
  )
}
