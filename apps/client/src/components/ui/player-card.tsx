import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import type { Player } from "@mafia/types"
import { Badge } from "@/components/ui/badge"
import { User, UserPlus, Check } from "lucide-react"
import { PulseRing } from "@/components/ui/pulse-ring"
import { playerAvatarUrl } from "@/lib/avatar"

const playerCardVariants = cva(
  "rounded-md border p-md flex flex-col items-center justify-center relative transition-colors",
  {
    variants: {
      variant: {
        default:
          "bg-surface-card text-on-surface border-border-subtle shadow-md",
        host:
          "bg-surface-card-elevated text-on-surface border-border-interactive shadow-blue-glow",
        empty:
          "bg-surface-deep text-on-surface-faint border-dashed border-border-disabled opacity-40 shadow-none",
        selected:
          "bg-surface-card border-primary text-on-surface shadow-[0_0_8px_color-mix(in_srgb,var(--color-primary)_50%,transparent)]",
        confirmed:
          "bg-surface-panel border-primary text-primary-soft shadow-ice-glow opacity-80",
        danger:
          "bg-surface-card border-mafia-crimson text-on-surface shadow-mafia-glow",
        "doctor-confirmed":
          "bg-surface-panel border-success text-success shadow-[0_0_8px_color-mix(in_srgb,var(--color-success)_50%,transparent)] opacity-80",
        disabled:
          "bg-surface-deep text-on-surface-faint border-dashed border-border-disabled opacity-50 shadow-none grayscale",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface PlayerCardProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof playerCardVariants> {
  player?: Player
  isEmpty?: boolean
  onKick?: (id: string, name: string) => void
}

const PlayerCard = React.forwardRef<HTMLDivElement, PlayerCardProps>(
  ({ className, variant, player, isEmpty, onKick, ...props }, ref) => {
    // If not explicitly set, determine variant based on player status
    const actualVariant =
      variant || (isEmpty ? "empty" : player?.isHost ? "host" : "default")

    if (isEmpty || !player) {
      return (
        <div
          ref={ref}
          className={cn(playerCardVariants({ variant: actualVariant }), className)}
          {...props}
        >
          <div className="w-16 h-16 rounded-full bg-surface-deep border border-dashed border-border-disabled mb-sm flex items-center justify-center overflow-hidden text-on-surface-faint">
            <UserPlus className="w-8 h-8" />
          </div>
          <span className="font-code-md text-body-sm text-on-surface-faint">
            EMPTY
          </span>
        </div>
      )
    }

    return (
      <div
        ref={ref}
        className={cn(
          playerCardVariants({ variant: actualVariant }),
          // Desaturate clearly if dead or disconnected
          (!player.isAlive || !player.isConnected) && "opacity-50 grayscale",
          className
        )}
        {...props}
      >
        {player.isHost && (
          <Badge variant="host" className="absolute top-xs right-xs">
            HOST
          </Badge>
        )}
        {onKick && !player.isHost && (
          <button 
            className="absolute top-xs left-xs w-6 h-6 rounded-full bg-surface-deep border border-mafia-crimson text-mafia-crimson flex items-center justify-center hover:bg-mafia-crimson hover:text-on-primary transition-colors z-10"
            onClick={(e) => { e.stopPropagation(); onKick(player.id, player.name); }}
          >
            <span className="sr-only">Kick</span>
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        )}
        <div
          className={cn(
            "w-16 h-16 rounded-full bg-surface-deep border mb-sm flex items-center justify-center overflow-hidden transition-colors",
            actualVariant === "host"
              ? "border-border-interactive text-primary"
              : actualVariant === "selected"
              ? "border-primary text-primary"
              : actualVariant === "confirmed"
              ? "border-primary text-primary-soft"
              : actualVariant === "danger"
              ? "border-mafia-crimson text-mafia-crimson"
              : actualVariant === "doctor-confirmed"
              ? "border-success text-success"
              : "border-border-subtle text-on-surface-faint"
          )}
        >
          {player.avatarId ? (
            <img
              src={playerAvatarUrl(player.avatarId)}
              alt=""
              className="w-full h-full"
              draggable={false}
            />
          ) : (
            <User className="w-8 h-8" />
          )}
        </div>
        <span
          className={cn(
            "font-code-md text-code-md truncate w-full text-center px-xs",
            !player.isConnected
              ? "text-warning"
              : !player.isAlive
              ? "text-on-surface-faint line-through"
              : "text-on-surface"
          )}
        >
          {player.name}
        </span>
        {!player.isConnected && (
          <span className="absolute bottom-xs font-label-sm text-label-sm text-warning uppercase tracking-widest">
            Reconnecting
          </span>
        )}
        {!player.isAlive && player.isConnected && (
          <span className="absolute bottom-xs font-label-sm text-label-sm text-mafia uppercase tracking-widest">
            Eliminated
          </span>
        )}
        {(actualVariant === "selected" || actualVariant === "danger" || actualVariant === "confirmed" || actualVariant === "doctor-confirmed") && (
          <>
            <PulseRing
              color={
                actualVariant === "danger"
                  ? "var(--color-mafia-crimson)"
                  : actualVariant === "doctor-confirmed"
                  ? "var(--color-success)"
                  : "var(--color-primary)"
              }
            />
            <div
              className={cn(
                "absolute top-xs right-xs w-5 h-5 rounded-full flex items-center justify-center shadow-md z-10",
                actualVariant === "danger" ? "bg-mafia-crimson" : actualVariant === "doctor-confirmed" ? "bg-success" : "bg-primary"
              )}
            >
              <Check className="w-3 h-3 text-on-primary" strokeWidth={3} />
            </div>
          </>
        )}
      </div>
    )
  }
)
PlayerCard.displayName = "PlayerCard"

export { PlayerCard, playerCardVariants }
