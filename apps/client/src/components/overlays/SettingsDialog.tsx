import * as React from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import type { RoomSettings } from "@mafia/types"
import { DISCUSSION_TIMER_OPTIONS, VOTE_TIMER_OPTIONS, NIGHT_TIMER_OPTIONS } from "@mafia/types"
import { socketClient } from "@/net/socketClient"

export interface SettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  settings?: RoomSettings | null;
}

export function SettingsDialog({ open, onOpenChange, settings }: SettingsDialogProps) {
  const [discussionTimer, setDiscussionTimer] = React.useState(settings?.discussionTimer ?? 150)
  const [voteTimer, setVoteTimer] = React.useState(settings?.voteTimer ?? 10)
  const [nightTimer, setNightTimer] = React.useState(settings?.nightTimer ?? 10)

  React.useEffect(() => {
    if (open && settings) {
      setDiscussionTimer(settings.discussionTimer)
      setVoteTimer(settings.voteTimer)
      setNightTimer(settings.nightTimer)
    }
  }, [open, settings])

  const handleSave = () => {
    socketClient.emit("room:settings", { discussionTimer, voteTimer, nightTimer })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="uppercase">Room Settings</DialogTitle>
        </DialogHeader>
        <div className="space-y-sm text-body-sm text-on-surface-faint my-md">
          <div className="flex justify-between py-xs border-b border-border-strong items-center">
            <span>Discussion Timer</span>
            <select
              value={discussionTimer}
              onChange={(e) => setDiscussionTimer(Number(e.target.value))}
              className="bg-surface-deep text-primary-soft p-xs rounded border border-border-interactive"
            >
              {DISCUSSION_TIMER_OPTIONS.map((s) => (
                <option key={s} value={s}>{s}s</option>
              ))}
            </select>
          </div>
          <div className="flex justify-between py-xs border-b border-border-strong items-center">
            <span>Voting Timer</span>
            <select
              value={voteTimer}
              onChange={(e) => setVoteTimer(Number(e.target.value))}
              className="bg-surface-deep text-primary-soft p-xs rounded border border-border-interactive"
            >
              {VOTE_TIMER_OPTIONS.map((s) => (
                <option key={s} value={s}>{s}s</option>
              ))}
            </select>
          </div>
          <div className="flex justify-between py-xs border-b border-border-strong items-center">
            <span>Night Timer</span>
            <select
              value={nightTimer}
              onChange={(e) => setNightTimer(Number(e.target.value))}
              className="bg-surface-deep text-primary-soft p-xs rounded border border-border-interactive"
            >
              {NIGHT_TIMER_OPTIONS.map((s) => (
                <option key={s} value={s}>{s}s</option>
              ))}
            </select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="secondary" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button variant="primary" onClick={handleSave}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
