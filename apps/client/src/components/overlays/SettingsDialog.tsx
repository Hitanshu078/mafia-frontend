import * as React from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { TimerStepper } from "@/components/ui/timer-stepper"
import type { RoomSettings } from "@mafia/types"
import {
  DISCUSSION_TIMER_MIN_SECONDS,
  DISCUSSION_TIMER_MAX_SECONDS,
  VOTE_TIMER_MIN_SECONDS,
  VOTE_TIMER_MAX_SECONDS,
  TIMER_STEP_SECONDS,
} from "@mafia/types"
import { socketClient } from "@/net/socketClient"
import { cn } from "@/lib/utils"

export interface SettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  settings?: RoomSettings | null;
}

export function SettingsDialog({ open, onOpenChange, settings }: SettingsDialogProps) {
  const [discussionTimer, setDiscussionTimer] = React.useState(settings?.discussionTimer ?? 150)
  const [voteTimer, setVoteTimer] = React.useState(settings?.voteTimer ?? 15)
  const [soundEffects, setSoundEffects] = React.useState(settings?.soundEffects ?? true)

  React.useEffect(() => {
    if (open && settings) {
      setDiscussionTimer(settings.discussionTimer)
      setVoteTimer(settings.voteTimer)
      setSoundEffects(settings.soundEffects)
    }
  }, [open, settings])

  const handleSave = () => {
    socketClient.emit("room:settings", { discussionTimer, voteTimer, soundEffects })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="uppercase">Room Settings</DialogTitle>
        </DialogHeader>
        <div className="space-y-sm text-body-sm text-on-surface-faint my-md">
          <TimerStepper
            label="Discussion Timer"
            value={discussionTimer}
            min={DISCUSSION_TIMER_MIN_SECONDS}
            max={DISCUSSION_TIMER_MAX_SECONDS}
            step={TIMER_STEP_SECONDS}
            onChange={setDiscussionTimer}
          />
          <TimerStepper
            label="Voting Timer"
            value={voteTimer}
            min={VOTE_TIMER_MIN_SECONDS}
            max={VOTE_TIMER_MAX_SECONDS}
            step={TIMER_STEP_SECONDS}
            onChange={setVoteTimer}
          />
          <div className="flex justify-between items-center py-xs">
            <span>Sound Effects</span>
            <button
              type="button"
              role="switch"
              aria-checked={soundEffects}
              onClick={() => setSoundEffects((v) => !v)}
              className={cn(
                "w-11 h-6 rounded-full relative transition-colors duration-150 border",
                soundEffects ? "bg-primary border-primary" : "bg-surface-deep border-border-strong"
              )}
            >
              <span
                className={cn(
                  "absolute top-[2px] w-4 h-4 rounded-full bg-on-primary transition-transform duration-150",
                  soundEffects ? "translate-x-[22px]" : "translate-x-[3px]"
                )}
              />
            </button>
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
