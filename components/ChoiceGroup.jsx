import { cn } from '@/lib/utils';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

const labelAndText = (o) => (
  <>
    {o.label}
    {o.text ? <span className="text-sm font-normal">{o.text}</span> : null}
  </>
);

// Choix unique parmi quelques options ({ label, text, on, pick }). Recliquer sur l'option active ne la désélectionne pas.
// variant : "segmented" pour une barre d'options, "tile" ou "accent" (choix en jaune) pour des tuiles, sur deux colonnes par défaut.
// renderItem : contenu d'une option, si le libellé et son texte ne suffisent pas.
export default function ChoiceGroup({ options, variant = 'segmented', className, itemClassName, renderItem = labelAndText, ...props }) {
  const tiles = variant !== 'segmented';
  return (
    <ToggleGroup
      variant={variant}
      size={tiles ? 'tile' : 'touch'}
      spacing={tiles ? 2 : 1}
      className={cn('w-full', tiles ? 'grid grid-cols-2 items-stretch' : 'bg-(--bg) p-1', className)}
      value={options.filter((o) => o.on).map((o) => String(o.label))}
      onValueChange={([label]) => options.find((o) => String(o.label) === label)?.pick()}
      {...props}
    >
      {options.map((o) => (
        <ToggleGroupItem key={o.label} value={String(o.label)} className={cn('flex-1', itemClassName)}>
          {renderItem(o)}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
