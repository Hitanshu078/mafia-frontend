import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"

export interface RulesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function RulesDialog({ open, onOpenChange }: RulesDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-primary uppercase text-center">How to Play</DialogTitle>
        </DialogHeader>
        <div className="space-y-md text-body-md text-on-surface-secondary my-md">
          <p>The town is divided into two factions: the uninformed majority (Villagers) and the informed minority (Mafia).</p>
          <p>During the Night, the Mafia secretly eliminates a player. The Doctor may protect someone, and the Detective may investigate.</p>
          <p>During the Day, everyone discusses who they suspect and votes to eliminate them.</p>
        </div>
        <DialogFooter>
          <Button variant="primary" onClick={() => onOpenChange(false)}>Understood</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
