import { cn } from '@/lib/utils';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

// Choix unique parmi quelques options ({ label, text, on, pick }). Recliquer sur l'option active ne la désélectionne pas.
// variant : "segmented" pour une barre d'options, "tile" pour des tuiles sur deux colonnes.
export default function ChoiceGroup({ options, variant = 'segmented', className, itemClassName, ...props }) {
  const tile = variant === 'tile';
  return (
    <ToggleGroup
      variant={variant}
      size={tile ? 'tile' : 'touch'}
      spacing={tile ? 2 : 1}
      className={cn('w-full', tile ? 'grid grid-cols-2 items-stretch' : 'bg-(--bg) p-1', className)}
      value={options.filter((o) => o.on).map((o) => String(o.label))}
      onValueChange={([label]) => options.find((o) => String(o.label) === label)?.pick()}
      {...props}
    >
      {options.map((o) => (
        <ToggleGroupItem key={o.label} value={String(o.label)} className={cn('flex-1', itemClassName)}>
          {o.label}
          {o.text ? <span className="text-sm font-normal">{o.text}</span> : null}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
