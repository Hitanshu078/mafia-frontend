
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Wordmark } from "@/components/ui/wordmark"

export interface LandingProps {
  variant?: 'default' | 'returning' | 'incompatible' | 'reduced-motion'
  roomCode?: string // For returning session
  onCreateGame?: () => void
  onJoinGame?: () => void
  onRejoin?: () => void
}

export function Landing({
  variant = 'default',
  roomCode = '8X9A2',
  onCreateGame,
  onJoinGame,
  onRejoin
}: LandingProps) {
  const isReducedMotion = variant === 'reduced-motion'
  const isIncompatible = variant === 'incompatible'
  const isReturning = variant === 'returning'

  return (
    <div className="relative w-full h-full bg-surface-deep overflow-hidden flex flex-col items-center">
      {/* Background Layers */}
      {!isReducedMotion && (
        <>
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-surface-card via-surface-deep to-surface-deep opacity-80 pointer-events-none" />
          <div className="absolute top-0 left-0 w-full h-[60%] bg-gradient-to-b from-primary-deep/20 to-transparent mix-blend-screen blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 w-full h-1/2 bg-gradient-to-t from-mafia-deep/10 to-transparent blur-2xl pointer-events-none" />
          {/* Noise/Vignette simulated classes - we'll just use simple gradients to avoid arbitrary classes if we can, or standard tailwind */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_30%,var(--color-surface-deep)_100%)] pointer-events-none" />
        </>
      )}

      {/* Warning Strip for Incompatible */}
      {isIncompatible && (
        <div className="absolute top-0 left-0 w-full bg-warning/20 text-warning p-sm flex items-start gap-sm z-50 border-b border-warning">
          <svg className="w-5 h-5 shrink-0 mt-xs" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <p className="font-body-sm text-body-sm">WebSocket connection failed. Your browser may not be supported for real-time play.</p>
        </div>
      )}

      {/* Content */}
      <div className={cn("relative h-full flex flex-col justify-between p-page-mobile z-10 w-full max-w-md", isIncompatible && "pt-3xl")}>
        <div className="h-24"></div>
        
        {/* Hero Title */}
        <div className="text-center relative z-10 mb-xl flex flex-col items-center">
          <Wordmark 
            size="display"
            className={cn("relative", !isReducedMotion && "drop-shadow-[0_0_12px_color-mix(in_srgb,var(--color-primary)_60%,transparent)]")}
            style={isReducedMotion ? { textShadow: '-1px -1px 0 var(--color-primary-deep)' } : { textShadow: '0 0 12px color-mix(in srgb, var(--color-primary) 60%, transparent), 0 0 24px color-mix(in srgb, var(--color-primary) 30%, transparent), -1px -1px 0 var(--color-primary-deep)' }}
          >
            Mafia
            {/* Slash effect */}
            {!isReducedMotion && !isIncompatible && (
              <span className="absolute -inset-x-4 inset-y-1/2 h-px bg-primary transform -rotate-12 mix-blend-overlay pointer-events-none"></span>
            )}
            <br />
            The City
          </Wordmark>
        </div>

        {/* CTAs */}
        <div className={cn("flex flex-col gap-md pb-page-desktop", isIncompatible && "opacity-50 pointer-events-none")}>
          {isReturning && (
            <div className="w-full bg-surface-card-elevated border-t border-border-locked p-md rounded-md flex items-center justify-between shadow-ice-glow mb-sm">
              <div className="flex items-center gap-sm">
                <div className="w-5 h-5 rounded-full border-2 border-border-locked opacity-80" />
                <div>
                  <div className="font-label-md text-label-md text-on-surface">Game in Progress</div>
                  <div className="font-body-sm text-body-sm text-on-surface-faint">Room: {roomCode}</div>
                </div>
              </div>
              <button onClick={onRejoin} className="text-primary-soft font-label-sm text-label-sm uppercase tracking-wider underline">Rejoin</button>
            </div>
          )}

          <Button 
            variant="primary" 
            className="w-full uppercase tracking-widest"
            onClick={onCreateGame}
          >
            Create Game
          </Button>
          <Button 
            variant="secondary" 
            className="w-full uppercase tracking-widest"
            onClick={onJoinGame}
          >
            Join Game
          </Button>
        </div>
      </div>
    </div>
  )
}
