import * as React from "react"
import { useGameStore } from "@/game/gameStore"
import { NumberTicker } from "@/components/magicui/number-ticker"
import { PlayerCard } from "@/components/ui/player-card"
import { Header } from "@/components/ui/header"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { socketClient } from "@/net/socketClient"
import { formatCountdown } from "@/lib/time"

export interface VotingProps {
  devTimer?: string
  devVotesIn?: number
  devTotalVoters?: number
}

export default function Voting({ devTimer, devVotesIn, devTotalVoters }: VotingProps) {
  const { players, myPlayerId, timerExpiresAt, localTimeMs, voteCount } = useGameStore()
  const myPlayer = players.find(p => p.id === myPlayerId)
  const isDead = myPlayer ? !myPlayer.isAlive : false

  const [selectedId, setSelectedId] = React.useState<string | null>(null)
  const [confirmId, setConfirmId] = React.useState<string | null>(null)
  const [hasVoted, setHasVoted] = React.useState(false)

  React.useEffect(() => {
    // Reset local vote state at the start of every voting round.
    setSelectedId(null)
    setHasVoted(false)
  }, [timerExpiresAt])

  const displayTimer = devTimer || formatCountdown(timerExpiresAt, localTimeMs)
  const votesIn = devVotesIn !== undefined ? devVotesIn : (voteCount?.votesIn ?? 0)
  const totalVoters = devTotalVoters !== undefined ? devTotalVoters : (voteCount?.totalVoters ?? players.filter(p => p.isAlive).length)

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
        <div className="flex flex-col items-center mb-xl gap-sm text-center">
          <h1 className="font-headline-md text-headline-md uppercase text-on-surface tracking-wide">
            Cast Your Vote
          </h1>
          <p className="font-code-md text-code-md text-primary-soft uppercase tracking-widest flex items-center justify-center gap-xs">
            <NumberTicker value={votesIn} /> / {totalVoters} Votes Cast
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-sm mb-4xl">
          {players.map((p) => {
            // Neutral styling except for the selected state
            const isSelected = p.id === selectedId
            // A player who is voted for just shows as selected, or maybe confirmed
            let variant: "default" | "selected" | "confirmed" | "disabled" = "default"
            if (!p.isAlive) {
              variant = "disabled"
            } else if (hasVoted && isSelected) {
              variant = "confirmed"
            } else if (isSelected) {
              variant = "selected"
            }
            
            return (
              <PlayerCard 
                key={p.id} 
                player={p} 
                variant={variant}
                onClick={() => {
                  if (p.isAlive && !hasVoted && !isDead) {
                    setConfirmId(p.id)
                  }
                }}
              />
            )
          })}
        </div>
      </main>

      {!hasVoted && !isDead && (
        <div className="fixed bottom-0 left-0 w-full p-gutter bg-surface border-t border-border-subtle pb-[max(16px,env(safe-area-inset-bottom))] z-50">
          <div className="max-w-full mx-auto flex flex-col gap-sm">
            <Button
              className="w-full uppercase tracking-widest"
              variant="secondary"
              onClick={() => {
                // No separate abstain event exists — simply not casting a
                // game:vote is what the server treats as abstaining.
                setHasVoted(true)
                setSelectedId(null)
              }}
            >
              Abstain
            </Button>
          </div>
        </div>
      )}
      
      <Dialog open={!!confirmId} onOpenChange={(open) => !open && setConfirmId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="uppercase text-mafia-crimson">Vote to eliminate {players.find(p => p.id === confirmId)?.name}?</DialogTitle>
            <DialogDescription>
              This action is irreversible for this phase.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setConfirmId(null)}>Cancel</Button>
            <Button variant="danger" onClick={() => {
              if (confirmId) socketClient.emit('game:vote', { targetId: confirmId })
              setHasVoted(true)
              setSelectedId(confirmId)
              setConfirmId(null)
            }}>Confirm</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {hasVoted && (
        <div className="fixed bottom-0 left-0 w-full p-gutter bg-surface border-t border-border-subtle pb-[max(16px,env(safe-area-inset-bottom))] z-50">
          <div className="max-w-full mx-auto">
            <Button
              className="w-full uppercase tracking-widest"
              variant="secondary"
              disabled
            >
              Waiting for others...
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
