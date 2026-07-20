import * as React from "react"
import { useGameStore } from "@/game/gameStore"
import { PlayerCard } from "@/components/ui/player-card"
import { Header } from "@/components/ui/header"
import { Button } from "@/components/ui/button"
import { MessageSquare, Clock, SkipForward } from "lucide-react"
import { socketClient } from "@/net/socketClient"
import { formatCountdown } from "@/lib/time"
import { useTimerSound } from "@/hooks/use-timer-sound"

export interface DiscussionProps {
  devTimer?: string
}

export default function Discussion({ devTimer }: DiscussionProps) {
  const { players, myPlayerId, timerExpiresAt, localTimeMs, settings } = useGameStore()

  const isHost = players.find(p => p.id === myPlayerId)?.isHost ?? false
  const displayTimer = devTimer || formatCountdown(timerExpiresAt, localTimeMs)

  useTimerSound(timerExpiresAt, localTimeMs)

  const [ending, setEnding] = React.useState(false)

  return (
    <div className="relative w-full h-full min-h-[100dvh] bg-surface flex flex-col">
      {/* Top App Bar */}
      <Header  
        className="sticky top-0"
        left={<span className="font-code-md text-code-md text-on-surface-faint">DISCUSSION</span>}
        center={
          <div className="font-code-lg text-code-lg text-primary tracking-widest text-center w-full max-w-[120px] mx-auto">
            {displayTimer}
          </div>
        }
      />

      <main className="flex-1 px-gutter pt-lg pb-xl overflow-y-auto max-w-full w-full mx-auto">
        <div className="flex flex-col items-center mb-xl gap-sm">
          <div className="w-16 h-16 rounded-full bg-surface-deep border border-border-interactive flex items-center justify-center text-primary-soft">
            <MessageSquare className="w-8 h-8" />
          </div>
          <h1 className="font-headline-md text-headline-md uppercase text-on-surface tracking-wide">
            Discuss the Evidence
          </h1>
          <p className="font-body-md text-body-md text-on-surface-faint text-center max-w-[300px]">
            Talk with the town. Find the Mafia. Protect the innocent.
          </p>
        </div>

        {/* Player Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-sm">
          {players.map((p) => (
            <PlayerCard key={p.id} player={p} />
          ))}
        </div>
      </main>

      {isHost && (
        <div className="fixed bottom-0 left-0 w-full p-gutter bg-surface-panel/90 backdrop-blur-md border-t border-border-strong pb-[max(16px,env(safe-area-inset-bottom))] z-50">
          <div className="max-w-full mx-auto flex gap-sm">
            {settings?.allowHostExtension && (
              <button
                className="flex-1 h-tap-target flex items-center justify-center gap-sm border border-border-strong text-on-surface-secondary hover:border-primary hover:text-primary transition-colors uppercase tracking-widest font-label-md text-label-md rounded-md"
                onClick={() => socketClient.emit("game:extend_timer")}
              >
                <Clock className="w-5 h-5" />
                Add 30s
              </button>
            )}
            <Button
              className="flex-1 uppercase tracking-widest flex items-center justify-center gap-sm"
              variant="primary"
              disabled={ending}
              onClick={() => {
                setEnding(true)
                socketClient.emit("game:end_discussion")
              }}
            >
              <SkipForward className="w-5 h-5" />
              End Discussion
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
