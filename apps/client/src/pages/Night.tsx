import * as React from "react"
import { useGameStore } from "@/game/gameStore"
import { PlayerCard } from "@/components/ui/player-card"
import { Header } from "@/components/ui/header"
import { cn } from "@/lib/utils"
import { User } from "lucide-react"
import { socketClient } from "@/net/socketClient"

export interface NightProps {
  // For dev fixtures only
  devRole?: "mafia" | "doctor" | "detective" | "villager"
  devState?: string
}

export default function Night({ devRole, devState }: NightProps) {
  const { players, myRole: storeRole, myPlayerId, nightAckResult, detectiveResult: storeDetectiveResult, clearNightAck } = useGameStore()

  const role = devRole || storeRole || "villager"

  // Current target for mafia/doctor/detective, or null (undecided/retracted).
  // For mafia and doctor this is freely changeable — every click sends the
  // current choice to the server immediately, and the server always keeps
  // whichever one arrived last. The detective is the one deliberate
  // exception: their inspect reveals the result immediately and can't be
  // undone, so `detectiveLocked` makes that single click final.
  const [targetId, setTargetId] = React.useState<string | null>(null)
  const [detectiveLocked, setDetectiveLocked] = React.useState(false)

  React.useEffect(() => {
    // Defensive reset — Night unmounts/remounts every round anyway (GameRoute
    // swaps it out for Dawn/Discussion in between), but this covers the case
    // where the role prop itself changes without a full remount.
    setTargetId(null)
    setDetectiveLocked(false)
  }, [role])

  React.useEffect(() => {
    if (devState === 'selected' || devState === 'confirmed') {
      setTargetId(players[1]?.id)
      if (devRole === 'detective') setDetectiveLocked(true)
    }
    if (devState === 'result_mafia' || devState === 'result_innocent') {
      setTargetId(players[1]?.id)
      setDetectiveLocked(true)
    }
  }, [devState, devRole, players])

  React.useEffect(() => {
    if (nightAckResult === false) {
      // Rejected (e.g. doctor repeat-target, mafia teammate) — clear so they
      // can immediately pick someone else.
      setTargetId(null)
      setDetectiveLocked(false)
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
    if (isVillager) return
    if (role === 'detective' && detectiveLocked) return
    if (id === myPlayer?.id && role !== 'doctor') return
    if (role === 'detective' && players.find(p => p.id === id)?.role === 'detective') return

    if (role === 'detective') {
      // One-shot: the result is revealed the instant this fires, so there is
      // nothing to toggle or undo — select and commit are the same action.
      setTargetId(id)
      setDetectiveLocked(true)
      socketClient.emit('game:night_action', { targetId: id })
      return
    }

    // Mafia/doctor: click the current target again to retract, click a
    // different player to switch — functional update so rapid clicks can't
    // race a stale closure.
    setTargetId((prev) => {
      const next = prev === id ? null : id
      socketClient.emit('game:night_action', { targetId: next })
      return next
    })
  }

  if (isVillager) {
    return (
      <div className="relative w-full h-full min-h-[100dvh] bg-surface-deep flex flex-col items-center justify-center">
        <Header transparent left={<span className="font-code-md text-code-md text-on-surface-faint">NIGHT</span>} right={<div/>} className="absolute top-0 w-full" />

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

  const targetName = players.find(p => p.id === targetId)?.name

  return (
    <div className="relative w-full h-full min-h-[100dvh] bg-surface flex flex-col">
      <Header
        left={<span className="font-code-md text-code-md text-on-surface-faint">NIGHT</span>}
        right={<div/>}
        className="sticky top-0 bg-surface/80 backdrop-blur-md"
      />

      <main className="flex-1 px-gutter pt-lg pb-[120px] overflow-y-auto max-w-full w-full mx-auto">

        <div className="flex flex-col items-center mb-lg">
          <h2 className={cn(
            "font-headline-md text-headline-md tracking-widest uppercase mb-xs",
            role === 'mafia' ? "text-mafia-crimson" : "text-primary"
          )}>
            {role === 'mafia' ? 'Who dies?' : role === 'doctor' ? 'Who lives?' : 'Investigate'}
          </h2>
          <p className="font-body-sm text-body-sm text-on-surface-secondary text-center">
            {role === 'detective'
              ? (detectiveLocked ? "Waiting for other players..." : "Discover a player's true allegiance.")
              : targetId
                ? <>Target: <span className="text-on-surface">{targetName}</span> — tap again to change.</>
                : role === 'mafia' ? 'Select a target to eliminate.' : 'Protect one player from harm.'}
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
              else if (role === 'doctor') cardVariant = "doctor-confirmed"
              else if (role === 'detective') cardVariant = "confirmed"
            }

            return (
              <div
                key={p.id}
                className={cn(
                  "relative cursor-pointer transition-all",
                  targetId && !isTarget ? "opacity-30" : "",
                  targetId && isTarget ? "z-10 scale-105" : "",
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

                {role === 'detective' && detectiveLocked && isTarget && detectiveResult && (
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

      {role === 'detective' && detectiveLocked && (
        <div className="fixed bottom-0 left-0 w-full p-gutter bg-surface-panel/90 backdrop-blur-md border-t border-border-strong pb-[max(16px,env(safe-area-inset-bottom))] z-50">
          <div className="max-w-full mx-auto">
            <div className="w-full h-tap-target flex items-center justify-center gap-sm border border-border-strong text-on-surface-secondary uppercase tracking-widest font-label-md text-label-md rounded-md">
              Waiting for other players...
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
