import { EditView } from "@/components/studio/edit-view"
import { EDIT_TOOLS } from "@/lib/edit-tools"

export const metadata = { title: "Modifier une vidéo" }

export default function EditVideoPage() {
  return <EditView toolId={EDIT_TOOLS[0].id} />
}
