import { Badge } from "@/components/ui/badge"

export function Specs({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-wrap gap-1">
      {items.map((item) => (
        <Badge key={item} render={<li />} variant="secondary" className="h-6 rounded-md px-1.5">
          {item}
        </Badge>
      ))}
    </ul>
  )
}

export function NewBadge({ className }: { className?: string }) {
  return (
    <Badge className={`rounded-[5px] px-1.5 text-[10px] font-extrabold ${className ?? ""}`}>NOUVEAU</Badge>
  )
}
