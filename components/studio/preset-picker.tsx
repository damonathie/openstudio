"use client"

import { SearchIcon, XIcon } from "lucide-react"
import { useState } from "react"

import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { MODELS, PRESETS } from "@/lib/studio"
import { updateForm, useVideoStore } from "@/lib/video-store"

import { LinkButton } from "./link-button"
import { PresetCard } from "./preset-card"
import { NewBadge } from "./specs"

// « epaule » doit trouver « À l’épaule ».
const plain = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()

export function PresetPicker() {
  const form = useVideoStore((state) => state.form)
  const [search, setSearch] = useState("")
  const found = PRESETS.filter((preset) => plain(preset.name).includes(plain(search.trim())))

  return (
    <>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <Tabs
          value={form.model}
          onValueChange={(model) => updateForm({ model: String(model) })}
          className="max-w-full min-w-0 overflow-x-auto"
        >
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
              value={search}
              onChange={(event) => setSearch(event.target.value)}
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
      {found.length ? (
        <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-5">
          {found.map((preset) => (
            <li key={preset.id}>
              <PresetCard preset={preset} selected={preset.id === form.presetId} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-muted-foreground py-16 text-center text-sm">
          Aucun effet ne correspond à « {search} ».
        </p>
      )}
    </>
  )
}
