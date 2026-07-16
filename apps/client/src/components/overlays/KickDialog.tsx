import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"

export interface KickDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  playerName: string;
  onConfirm: () => void;
}

export function KickDialog({ open, onOpenChange, playerName, onConfirm }: KickDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm border-mafia-crimson shadow-mafia-glow text-center">
        <DialogHeader>
          <DialogTitle className="uppercase text-mafia-crimson">Kick Player?</DialogTitle>
          <DialogDescription>
            Are you sure you want to remove <strong className="text-on-surface">{playerName}</strong> from the lobby?
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="secondary" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button variant="danger" onClick={() => {
            onConfirm();
            onOpenChange(false);
          }}>Kick</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
