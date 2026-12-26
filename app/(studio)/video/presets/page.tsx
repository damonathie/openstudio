import { SearchIcon, XIcon } from "lucide-react"

import { LinkButton } from "@/components/studio/link-button"
import { CreateVideoPanel } from "@/components/studio/create-video-panel"
import { PresetCard } from "@/components/studio/preset-card"
import { NewBadge } from "@/components/studio/specs"
import { Workspace } from "@/components/studio/workspace"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { MODELS, PRESETS } from "@/lib/studio"

export const metadata = { title: "Effets" }

export default function PresetsPage() {
  return (
    <Workspace stageFirst panel={<CreateVideoPanel />}>
      <h1 className="sr-only">Choisir un effet</h1>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <Tabs defaultValue={MODELS[0].name} className="max-w-full min-w-0 overflow-x-auto">
          <TabsList variant="line" aria-label="Modèle" className="h-9! justify-start gap-5 p-0">
            {MODELS.map((model) => (
              <TabsTrigger
                key={model.name}
                value={model.name}
                className="after:bg-primary flex-none px-0 after:bottom-0! data-active:font-semibold"
              >
                {model.name}
                {model.isNew ? <NewBadge /> : null}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <div className="flex w-full gap-2 sm:w-auto">
          <InputGroup className="bg-card h-9 sm:w-50">
            <InputGroupInput
              type="search"
              placeholder="Rechercher un effet"
              aria-label="Rechercher un effet"
            />
            <InputGroupAddon className="pl-3">
              <SearchIcon />
            </InputGroupAddon>
          </InputGroup>
          <LinkButton href="/video" aria-label="Fermer les effets" variant="secondary" size="icon-lg">
            <XIcon />
          </LinkButton>
        </div>
      </div>
      <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-5">
        {PRESETS.map((preset) => (
          <li key={preset.id}>
            <PresetCard preset={preset} selected={preset.id === "general"} />
          </li>
        ))}
      </ul>
    </Workspace>
  )
}
