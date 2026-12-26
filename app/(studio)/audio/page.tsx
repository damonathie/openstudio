import { AudioView } from "@/components/studio/audio-view"

export const metadata = { title: "Audio" }

export default function SpeechPage() {
  return <AudioView mode="speech" />
}
