import { AudioView } from "@/components/studio/audio-view"

export const metadata = { title: "Changer la voix" }

export default function VoicePage() {
  return <AudioView mode="voice" />
}
