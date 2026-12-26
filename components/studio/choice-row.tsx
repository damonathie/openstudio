import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

import { PanelCard } from "./workspace"

// Réglage à choix unique : un libellé et ses options, à parts égales.
export function ChoiceRow({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: string[]
  value: string
  onChange: (value: string) => void
}) {
  return (
    <PanelCard className="shrink-0 pt-2.5">
      <span className="text-muted-foreground text-[13px]">{label}</span>
      <ToggleGroup
        value={[value]}
        onValueChange={([next]) => next && onChange(next)}
        spacing={1}
        aria-label={label}
        className="mt-1.5 w-full"
      >
        {options.map((option) => (
          <ToggleGroupItem
            key={option}
            value={option}
            className="flex-1 bg-white/4 px-1 text-[13px] aria-pressed:bg-white/12"
          >
            {option}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </PanelCard>
  )
}
