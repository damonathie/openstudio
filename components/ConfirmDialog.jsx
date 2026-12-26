import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog';

// Demande confirmation avant une action qui efface quelque chose. trigger : le bouton qui ouvre la fenêtre.
// « Annuler » vient en premier pour recevoir le focus à l'ouverture.
export default function ConfirmDialog({ trigger, title, description, confirmLabel, onConfirm }) {
  return (
    <Dialog>
      <DialogTrigger render={trigger} />
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" size="touch" />}>Annuler</DialogClose>
          <DialogClose render={<Button variant="destructive" size="touch" />} onClick={onConfirm}>
            {confirmLabel}
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
