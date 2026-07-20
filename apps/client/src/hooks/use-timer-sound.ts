import * as React from "react"
import { playSound } from "@/lib/sounds"

const WARNING_THRESHOLD_MS = 10_000

/** Plays a warning tone at 10s remaining and an end tone at 0, once per timer. */
export function useTimerSound(timerExpiresAt: number | null, localTimeMs: number): void {
  const warnedFor = React.useRef<number | null>(null)
  const endedFor = React.useRef<number | null>(null)

  React.useEffect(() => {
    warnedFor.current = null
    endedFor.current = null
  }, [timerExpiresAt])

  React.useEffect(() => {
    if (timerExpiresAt === null) return
    const remaining = timerExpiresAt - localTimeMs

    if (remaining <= WARNING_THRESHOLD_MS && remaining > 0 && warnedFor.current !== timerExpiresAt) {
      warnedFor.current = timerExpiresAt
      playSound('timerWarning')
    }

    if (remaining <= 0 && endedFor.current !== timerExpiresAt) {
      endedFor.current = timerExpiresAt
      playSound('timerEnd')
    }
  }, [timerExpiresAt, localTimeMs])
}
