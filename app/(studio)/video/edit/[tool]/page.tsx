import { notFound } from "next/navigation"
import { Suspense } from "react"

import { EditView } from "@/components/studio/edit-view"
import { EDIT_TOOLS } from "@/lib/edit-tools"

type Props = { params: Promise<{ tool: string }> }

const findTool = async (params: Props["params"]) => {
  const { tool } = await params
  return EDIT_TOOLS.find((t) => t.id === tool)
}

export function generateStaticParams() {
  return EDIT_TOOLS.map(({ id }) => ({ tool: id }))
}

export async function generateMetadata({ params }: Props) {
  const tool = await findTool(params)
  return { title: tool ? `${tool.name} | Modifier une vidéo` : "Modifier une vidéo" }
}

async function Tool({ params }: Props) {
  const tool = await findTool(params)
  if (!tool) notFound()
  return <EditView toolId={tool.id} />
}

export default function EditToolPage({ params }: Props) {
  return (
    <Suspense>
      <Tool params={params} />
    </Suspense>
  )
}
