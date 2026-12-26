"use client"

import type { LucideIcon } from "lucide-react"

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { cn } from "@/lib/utils"

// Réglage sous forme de liste déroulante. format : comment afficher une valeur.
export function SettingSelect<T extends string | number>({
  label,
  icon: Icon,
  value,
  options,
  format = String,
  onChange,
  className,
}: {
  label: string
  icon: LucideIcon
  value: T
  options: T[]
  format?: (value: T) => string
  onChange: (value: T) => void
  className?: string
}) {
  return (
    <Select value={value} onValueChange={(next) => next !== null && onChange(next as T)}>
      <SelectTrigger
        aria-label={label}
        className={cn("bg-card! h-10! w-full rounded-xl px-2.5 font-semibold hover:bg-white/8!", className)}
      >
        <span className="flex min-w-0 items-center gap-1.5">
          <Icon />
          <SelectValue>{(current: T) => format(current)}</SelectValue>
        </span>
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false}>
        {options.map((option) => (
          <SelectItem key={option} value={option}>
            {format(option)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
