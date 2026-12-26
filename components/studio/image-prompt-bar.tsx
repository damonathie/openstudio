import { ImagePlusIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

import { GenerateButton } from "./generate-button"

const SETTINGS = [
  { label: "Sujet", options: ["Scène", "Personnage", "Produit"] },
  { label: "Format", options: ["16:9", "9:16", "1:1"] },
  { label: "Images", options: ["1", "2", "4"], selected: "4" },
]

// Barre de création, posée au bas de la galerie.
export function ImagePromptBar() {
  return (
    <section
      aria-label="Nouvelle image"
      className="bg-card/95 sticky bottom-4 z-10 mx-auto flex w-full max-w-230 flex-col gap-3 rounded-2xl border p-3 shadow-2xl shadow-black/60 backdrop-blur-md max-md:static max-md:order-first md:flex-row md:items-end"
    >
      <div className="min-w-0 flex-1">
        <div className="flex gap-2">
          <Button variant="secondary" size="icon-lg" aria-label="Ajouter une image de référence">
            <ImagePlusIcon />
          </Button>
          <Textarea
            aria-label="Décris ton image"
            placeholder="Une potière façonne un vase dans une cour ombragée"
            className="min-h-14 flex-1 resize-none border-0 bg-transparent px-1 py-1.5 focus-visible:ring-0 md:text-[15px]"
          />
        </div>
        <div className="mt-1 flex flex-wrap gap-x-3 gap-y-2">
          {SETTINGS.map(({ label, options, selected }) => (
            <ToggleGroup
              key={label}
              size="sm"
              spacing={1}
              defaultValue={[selected ?? options[0]]}
              aria-label={label}
              className="rounded-lg bg-black/30 p-0.5"
            >
              {options.map((option) => (
                <ToggleGroupItem
                  key={option}
                  value={option}
                  className="text-muted-foreground aria-pressed:text-foreground"
                >
                  {option}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          ))}
        </div>
      </div>
      <GenerateButton href="/image" className="md:w-40" />
    </section>
  )
}
