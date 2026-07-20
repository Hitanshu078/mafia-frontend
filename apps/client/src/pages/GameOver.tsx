
import * as React from "react"
import type { GameOverPayload } from "@mafia/types"
import { Header } from "@/components/ui/header"
import { Crown, RefreshCcw, LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useGameStore } from "@/game/gameStore"
import { useNavigate } from "react-router-dom"
import { socketClient } from "@/net/socketClient"
import { Confetti, type ConfettiRef } from "@/components/magicui/confetti"
import { playerAvatarUrl } from "@/lib/avatar"

export interface GameOverProps {
  devPayload?: GameOverPayload
}

export default function GameOver({ devPayload }: GameOverProps) {
  const navigate = useNavigate()
  const { players, myPlayerId, gameOverPayload, forgetSession } = useGameStore()
  const isHost = players.find(p => p.id === myPlayerId)?.isHost ?? false
  const payload: GameOverPayload = devPayload || gameOverPayload || {
    winner: 'city',
    roles: {},
    leaderboard: [],
    rounds: 5
  }

  const handleLeave = () => {
    socketClient.emit('room:leave')
    forgetSession()
    navigate('/', { replace: true })
  }

  const isMafiaWin = payload.winner === 'mafia'
  const mafiaPlayers = Object.entries(payload.roles)
    .filter(([_, role]) => role === 'mafia')
    .map(([id]) => players.find(p => p.id === id)?.name || "Unknown Player")

  const confettiRef = React.useRef<ConfettiRef>(null)

  React.useEffect(() => {
    if (isMafiaWin) return

    // A handful of small, randomly-timed bursts over ~4s reads as a calm
    // celebration rather than a single particle-cannon dump.
    const burstCount = 5 + Math.floor(Math.random() * 2)
    const timers: ReturnType<typeof setTimeout>[] = []
    for (let i = 0; i < burstCount; i++) {
      const delay = i * 650 + Math.random() * 350
      timers.push(setTimeout(() => {
        confettiRef.current?.fire({
          particleCount: 18 + Math.floor(Math.random() * 14),
          spread: 55 + Math.random() * 45,
          startVelocity: 22 + Math.random() * 12,
          origin: { x: 0.2 + Math.random() * 0.6, y: 0.15 + Math.random() * 0.2 },
        })
      }, delay))
    }
    return () => timers.forEach(clearTimeout)
  }, [isMafiaWin])

  return (
    <div className="flex flex-col h-[100dvh] bg-surface-canvas text-on-surface relative overflow-hidden">
      {isMafiaWin && (
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,color-mix(in_srgb,var(--color-mafia-crimson)_15%,transparent)_0%,transparent_70%)]" />
      )}
      {!isMafiaWin && (
        <Confetti
          ref={confettiRef}
          manualstart
          className="absolute inset-0 z-[999] pointer-events-none w-full h-full"
        />
      )}
      <Header
        left={<span className="font-code-md text-code-md text-on-surface-faint">GAME OVER</span>}
      />
      <div className="flex-1 overflow-y-auto w-full z-10">
        <div className="flex flex-col items-center justify-center min-h-full p-xl gap-xl text-center pb-32">
        {isMafiaWin ? (
          <>
            <div className="space-y-sm mb-lg">
              <h1 className="font-headline-hero text-headline-hero uppercase text-mafia-crimson tracking-wide" style={{ textShadow: '0 0 30px color-mix(in srgb, var(--color-mafia-crimson) 50%, transparent)' }}>
                Mafia Wins
              </h1>
              <p className="font-body-md text-body-md text-on-surface-faint">
                The city belongs to the syndicate now.
              </p>
            </div>
          </>
        ) : (
          <>
            <div className="w-32 h-32 rounded-full bg-surface-deep border border-primary flex items-center justify-center text-primary shadow-blue-glow mb-md">
              <Crown className="w-16 h-16" />
            </div>
            <div className="space-y-sm mb-lg">
              <h1 className="font-headline-hero text-headline-hero uppercase text-primary tracking-wide">
                Town Wins
              </h1>
              <p className="font-body-md text-body-md text-on-surface-faint">
                The mafia has been rooted out. The city is safe.
              </p>
            </div>
          </>
        )}
        
        <div className="w-full max-w-sm space-y-md">
          {mafiaPlayers.length > 0 && (
            <div className="bg-surface-panel p-md rounded-xl border border-border-subtle">
              <h3 className="font-headline-sm text-headline-sm text-mafia-crimson uppercase mb-sm border-b border-border-subtle pb-xs">The Syndicate</h3>
              <ul className="text-body-md text-on-surface flex flex-wrap gap-sm justify-center">
                {mafiaPlayers.map(name => (
                  <li key={name} className="px-sm py-xs bg-surface-deep rounded-md border border-mafia-crimson text-mafia-crimson">{name}</li>
                ))}
              </ul>
            </div>
          )}

          {payload.leaderboard.length > 0 && (
            <div className="bg-surface-panel p-md rounded-xl border border-border-subtle">
              <h3 className="font-headline-sm text-headline-sm text-primary uppercase mb-sm border-b border-border-subtle pb-xs">Leaderboard</h3>
              <ol className="text-body-md text-on-surface text-left space-y-xs">
                {payload.leaderboard.map((str, i) => {
                  const player = players.find(p => p.id === str)
                  const name = player?.name || str
                  return (
                    <li key={str} className="flex items-center gap-md">
                      <span className="text-on-surface-faint w-4">{i + 1}.</span>
                      {player && <img src={playerAvatarUrl(player.avatarId)} alt="" className="w-6 h-6 rounded-full" />}
                      <span>{name}</span>
                    </li>
                  )
                })}
              </ol>
            </div>
          )}

          <div className="text-body-sm text-on-surface-faint mt-md mb-xl">
            Game ended in {payload.rounds} rounds
          </div>

          {isHost ? (
            <Button
              variant="primary"
              className="w-full flex items-center justify-center gap-sm"
              onClick={() => socketClient.emit('game:play_again')}
            >
              <RefreshCcw className="w-5 h-5" />
              Play Again
            </Button>
          ) : (
            <p className="font-body-sm text-body-sm text-on-surface-faint">Waiting for the host to start a new game...</p>
          )}

          <Button
            variant="secondary"
            className="w-full flex items-center justify-center gap-sm"
            onClick={handleLeave}
          >
            <LogOut className="w-5 h-5" />
            Leave
          </Button>
        </div>
        </div>
      </div>
    </div>
  )
}
