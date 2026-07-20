import * as React from "react"
import { useGameStore } from "@/game/gameStore"
import { NumberTicker } from "@/components/magicui/number-ticker"
import { PlayerCard } from "@/components/ui/player-card"
import { Header } from "@/components/ui/header"
import { Button } from "@/components/ui/button"
import { AlertTriangle } from "lucide-react"
import { socketClient } from "@/net/socketClient"
import { formatCountdown } from "@/lib/time"
import { useTimerSound } from "@/hooks/use-timer-sound"
import { playSound } from "@/lib/sounds"

export interface VotingProps {
  devTimer?: string
  devVotesIn?: number
  devTotalVoters?: number
}

export default function Voting({ devTimer, devVotesIn, devTotalVoters }: VotingProps) {
  const { players, myPlayerId, timerExpiresAt, localTimeMs, voteCount } = useGameStore()
  const myPlayer = players.find(p => p.id === myPlayerId)
  const isDead = myPlayer ? !myPlayer.isAlive : false

  // The player currently being voted for, or null (undecided / abstaining).
  // This is intentionally freely changeable right up until the round
  // resolves — every change is sent to the server immediately, and the
  // server always keeps whichever choice arrived last.
  const [selectedId, setSelectedId] = React.useState<string | null>(null)

  useTimerSound(timerExpiresAt, localTimeMs)

  React.useEffect(() => {
    // Reset local vote state at the start of every voting round.
    setSelectedId(null)
  }, [timerExpiresAt])

  const displayTimer = devTimer || formatCountdown(timerExpiresAt, localTimeMs)
  const votesIn = devVotesIn !== undefined ? devVotesIn : (voteCount?.votesIn ?? 0)
  const totalVoters = devTotalVoters !== undefined ? devTotalVoters : (voteCount?.totalVoters ?? players.filter(p => p.isAlive).length)

  const selectedPlayer = players.find(p => p.id === selectedId)

  const handleSelect = (targetId: string) => {
    if (isDead) return
    // Functional update keyed off the toggle itself (not a stale closure over
    // `selectedId`) so rapid clicks can't race each other: click the
    // currently-selected player again to deselect/retract, click any other
    // alive player to switch to them instantly.
    setSelectedId((prev) => {
      const next = prev === targetId ? null : targetId
      socketClient.emit('game:vote', { targetId: next })
      if (next !== null) playSound('voteCast')
      return next
    })
  }

  const handleAbstain = () => {
    if (isDead) return
    setSelectedId(null)
    socketClient.emit('game:vote', { targetId: null })
  }

  return (
    <div className="relative w-full h-full min-h-[100dvh] bg-surface flex flex-col">
      <Header
        className="sticky top-0"
        left={<span className="font-code-md text-code-md text-on-surface-faint">VOTING</span>}
        center={
          <div className="font-code-lg text-code-lg text-primary tracking-widest text-center w-full max-w-[120px] mx-auto">
            {displayTimer}
          </div>
        }
      />

      <main className="flex-1 px-gutter pt-lg pb-xl overflow-y-auto max-w-full w-full mx-auto">
        <div className="flex flex-col items-center mb-md gap-sm text-center">
          <h1 className="font-headline-md text-headline-md uppercase text-on-surface tracking-wide">
            Cast Your Vote
          </h1>
          <p className="font-code-md text-code-md text-primary-soft uppercase tracking-widest flex items-center justify-center gap-xs">
            <NumberTicker value={votesIn} /> / {totalVoters} Votes Cast
          </p>
          {!isDead && (
            <p className="font-body-sm text-body-sm text-on-surface-faint">
              {selectedPlayer ? <>Voting to eliminate <span className="text-on-surface">{selectedPlayer.name}</span> — tap again to change.</> : "No vote cast yet — tap a player to vote."}
            </p>
          )}
        </div>

        {!isDead && (
          <div className="flex items-start gap-sm bg-surface-panel border border-warning/40 rounded-md px-md py-sm mb-lg max-w-md mx-auto">
            <AlertTriangle className="w-4 h-4 text-warning shrink-0 mt-[2px]" />
            <p className="font-body-sm text-body-sm text-warning">
              If you do not cast your vote before the timer ends, your vote will automatically be counted as Abstain.
            </p>
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-sm mb-4xl">
          {players.map((p) => {
            const isSelected = p.id === selectedId
            const variant: "default" | "confirmed" | "disabled" = !p.isAlive ? "disabled" : isSelected ? "confirmed" : "default"

            return (
              <PlayerCard
                key={p.id}
                player={p}
                variant={variant}
                className={p.isAlive && !isDead ? "cursor-pointer" : ""}
                onClick={() => {
                  if (p.isAlive) handleSelect(p.id)
                }}
              />
            )
          })}
        </div>
      </main>

      {!isDead && (
        <div className="fixed bottom-0 left-0 w-full p-gutter bg-surface border-t border-border-subtle pb-[max(16px,env(safe-area-inset-bottom))] z-50">
          <div className="max-w-full mx-auto">
            <Button
              className="w-full uppercase tracking-widest"
              variant={selectedId === null ? "primary" : "secondary"}
              onClick={handleAbstain}
            >
              {selectedId === null ? "Abstaining" : "Abstain Instead"}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
