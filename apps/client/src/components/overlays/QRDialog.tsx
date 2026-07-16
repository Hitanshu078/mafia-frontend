import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import QRCode from "react-qr-code"

export interface QRDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  code: string;
}

export function QRDialog({ open, onOpenChange, code }: QRDialogProps) {
  // Point at wherever this build is actually served from. A hardcoded domain
  // ships a QR that sends players to a host we do not control.
  const joinUrl = `${window.location.origin}/join/${code}`

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="border-none max-w-[280px] w-auto mx-auto" style={{ backgroundColor: 'white' }}>
        <div className="flex flex-col items-center gap-lg pt-lg">
          {/* White plate + black modules are a scannability requirement, not a
              palette choice — QR contrast must survive the noir theme. */}
          <QRCode value={joinUrl} size={200} />
          <div className="font-code-lg tracking-widest" style={{ color: 'black' }}>{code}</div>
          <Button variant="secondary" className="w-full" onClick={() => onOpenChange(false)}>Close</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
