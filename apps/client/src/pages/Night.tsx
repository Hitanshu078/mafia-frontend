import * as React from "react"
import { useGameStore } from "@/game/gameStore"
import { PlayerCard } from "@/components/ui/player-card"
import { Header } from "@/components/ui/header"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { User } from "lucide-react"
import { socketClient } from "@/net/socketClient"
import { formatCountdown } from "@/lib/time"

export interface NightProps {
  // For dev fixtures only
  devRole?: "mafia" | "doctor" | "detective" | "villager"
  devState?: string
}

export default function Night({ devRole, devState }: NightProps) {
  const { players, myRole: storeRole, myPlayerId, timerExpiresAt, localTimeMs, nightAckResult, detectiveResult: storeDetectiveResult, clearNightAck } = useGameStore()

  const role = devRole || storeRole || "villager"

  const [targetId, setTargetId] = React.useState<string | null>(null)
  const [confirmed, setConfirmed] = React.useState(false)

  React.useEffect(() => {
    // Reset local selection state at the start of every night.
    setTargetId(null)
    setConfirmed(false)
  }, [timerExpiresAt])

  React.useEffect(() => {
    if (devState === 'selected') {
      setTargetId(players[1]?.id)
    }
    if (devState === 'confirmed') {
      setTargetId(players[1]?.id)
      setConfirmed(true)
    }
    if (devState === 'result_mafia' || devState === 'result_innocent') {
      setTargetId(players[1]?.id)
      setConfirmed(true)
    }
  }, [devState, players])

  React.useEffect(() => {
    if (nightAckResult === false) {
      // Rejected (e.g. doctor repeat-target, mafia teammate) — let them pick again.
      setConfirmed(false)
      clearNightAck()
    } else if (nightAckResult === true) {
      clearNightAck()
    }
  }, [nightAckResult, clearNightAck])

  const myPlayer = players.find(p => p.id === myPlayerId)
  const isDead = myPlayer ? !myPlayer.isAlive : false
  const isVillager = role === 'villager' || isDead

  const detectiveResult: 'MAFIA' | 'INNOCENT' | null = devState === 'result_mafia'
    ? 'MAFIA'
    : devState === 'result_innocent'
      ? 'INNOCENT'
      : (storeDetectiveResult && storeDetectiveResult.targetId === targetId)
        ? (storeDetectiveResult.isMafia ? 'MAFIA' : 'INNOCENT')
        : null

  const handleSelect = (id: string) => {
    if (confirmed) return
    if (id === myPlayer?.id && role !== 'doctor') return
    if (isVillager) return
    if (role === 'detective' && players.find(p => p.id === id)?.role === 'detective') return
    setTargetId(id)
  }

  const handleConfirm = () => {
    if (!targetId) return
    setConfirmed(true)
    socketClient.emit('game:night_action', { targetId })
  }

  const Timer = () => (
    <div className="font-code-lg text-code-lg text-on-surface tracking-[0.2em]">
      {formatCountdown(timerExpiresAt, localTimeMs)}
    </div>
  )

  if (isVillager) {
    return (
      <div className="relative w-full h-full min-h-[100dvh] bg-surface-deep flex flex-col items-center justify-center">
        <Header  transparent left={<div/>} right={<div/>} className="absolute top-0 w-full" />
        <div className="absolute top-6 left-1/2 -translate-x-1/2 z-50">
          <Timer />
        </div>
        
        <div className="flex flex-col items-center opacity-50 grayscale pointer-events-none">
          <div className="w-24 h-24 rounded-full border border-border-subtle flex items-center justify-center mb-md">
            <span className="text-on-surface-faint font-label-md">WAIT</span>
          </div>
          <h2 className="font-headline-md text-headline-md text-on-surface-faint tracking-widest uppercase">The City Sleeps</h2>
          <p className="font-body-md text-body-md text-on-surface-faint mt-sm max-w-[200px] text-center">
            Listen for footsteps. Wait for dawn.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="relative w-full h-full min-h-[100dvh] bg-surface flex flex-col">
      <Header  left={<div/>} right={<div/>} className="sticky top-0 bg-surface/80 backdrop-blur-md" />
      <div className="fixed top-3 left-1/2 -translate-x-1/2 z-50 pointer-events-none">
        <Timer />
      </div>

      <main className={cn(
        "flex-1 px-gutter pt-lg pb-[120px] overflow-y-auto max-w-full w-full mx-auto transition-opacity",
        role === 'detective' && targetId && !confirmed ? "bg-surface-deep/50" : ""
      )}>
        
        <div className="flex flex-col items-center mb-lg">
          <h2 className={cn(
            "font-headline-md text-headline-md tracking-widest uppercase mb-xs",
            role === 'mafia' ? "text-mafia-crimson" : "text-primary"
          )}>
            {role === 'mafia' ? 'Who dies?' : role === 'doctor' ? 'Who lives?' : 'Investigate'}
          </h2>
          <p className="font-body-sm text-body-sm text-on-surface-secondary text-center">
            {role === 'mafia' ? 'Select a target to eliminate.' : role === 'doctor' ? 'Protect one player from harm.' : "Discover a player's true allegiance."}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-sm relative">
          {players.map((p) => {
            const isTarget = p.id === targetId
            const isPreviouslyProtected = role === 'doctor' && p.id === players[2]?.id && devState?.includes('protected')
            
            let cardVariant: "default" | "selected" | "confirmed" | "danger" | "doctor-confirmed" | "disabled" | "host" | "empty" = "default"
            
            if (isPreviouslyProtected) {
              cardVariant = "disabled"
            } else if (isTarget) {
              if (role === 'mafia') cardVariant = "danger"
              else if (role === 'doctor') cardVariant = confirmed ? "doctor-confirmed" : "selected"
              else if (role === 'detective') cardVariant = confirmed ? "confirmed" : "selected"
            }

            return (
              <div 
                key={p.id} 
                className={cn(
                  "relative cursor-pointer transition-all",
                  role === 'detective' && targetId && !isTarget ? "opacity-30" : "",
                  role === 'detective' && targetId && isTarget ? "z-10 scale-105" : "",
                  isPreviouslyProtected && "pointer-events-none"
                )}
                onClick={() => handleSelect(p.id)}
              >
                <PlayerCard 
                  player={p} 
                  variant={cardVariant}
                />
                
                {role === 'mafia' && isTarget && (
                  <svg className="absolute -top-[1px] -right-[1px] w-4 h-4 text-surface z-10" viewBox="0 0 16 16" fill="currentColor">
                    <path d="M0 0 L16 0 L16 16 Z" />
                    <line x1="0" y1="0" x2="16" y2="16" stroke="var(--color-mafia-crimson)" strokeWidth="1.5" />
                  </svg>
                )}

                {role === 'mafia' && isTarget && (
                  <div className="absolute -top-3 -right-3 flex -space-x-xs z-20">
                     <div className="w-6 h-6 rounded-full bg-mafia-deep border border-mafia-crimson flex items-center justify-center shadow-mafia-glow">
                       <User className="w-3 h-3 text-on-surface" />
                     </div>
                     <div className="w-6 h-6 rounded-full bg-mafia-deep border border-mafia-crimson flex items-center justify-center shadow-mafia-glow">
                       <User className="w-3 h-3 text-on-surface" />
                     </div>
                  </div>
                )}

                {role === 'detective' && confirmed && isTarget && detectiveResult && (
                  <div className={cn(
                    "absolute -bottom-4 left-1/2 -translate-x-1/2 px-sm py-[4px] rounded-sm font-label-sm text-label-sm tracking-widest whitespace-nowrap shadow-md z-20",
                    detectiveResult === 'MAFIA' ? "bg-mafia-crimson text-on-surface shadow-mafia-glow" : "bg-primary text-primary-soft shadow-ice-glow"
                  )}>
                    {detectiveResult}
                  </div>
                )}
                
                {isPreviouslyProtected && (
                   <div className="absolute inset-0 flex items-center justify-center bg-surface-deep/80 rounded-md z-10">
                     <span className="font-label-sm text-label-sm text-on-surface-faint tracking-widest uppercase">Protected</span>
                   </div>
                )}
              </div>
            )
          })}
        </div>
      </main>

      <div className="fixed bottom-0 left-0 w-full p-gutter bg-surface-panel/90 backdrop-blur-md border-t border-border-strong pb-[max(16px,env(safe-area-inset-bottom))] z-50">
        <div className="max-w-full mx-auto">
          <Button
            className="w-full uppercase tracking-widest"
            variant={confirmed ? "secondary" : role === 'mafia' ? "danger" : "primary"}
            disabled={!targetId || confirmed}
            onClick={handleConfirm}
          >
            {confirmed ? "Confirmed" : "Confirm Target"}
          </Button>
        </div>
      </div>
    </div>
  )
}
