import type { DawnResult } from "@mafia/types"
import { Header } from "@/components/ui/header"
import { Skull, HeartPulse } from "lucide-react"
import { useGameStore } from "@/game/gameStore"

export interface DawnProps {
  devResult?: DawnResult
}

export default function Dawn({ devResult }: DawnProps) {
  const storeResult = useGameStore((s) => s.dawnResult)
  const result: DawnResult = devResult || storeResult || {
    killed: null,
    saved: false,
  }


  const isKill = !!result.killed

  return (
    <div className="flex flex-col h-[100dvh] bg-surface text-on-surface">
      <Header
        left={<span className="font-code-md text-code-md text-on-surface-faint">DAWN</span>}
      />
      <div className="flex-1 flex flex-col items-center justify-center p-xl gap-xl text-center">
        {isKill ? (
          <>
            <div className="w-24 h-24 rounded-full bg-surface-deep border border-mafia-crimson flex items-center justify-center text-mafia-crimson shadow-mafia-glow">
              <Skull className="w-12 h-12" />
            </div>
            <div className="space-y-sm">
              <h1 className="font-headline-lg text-headline-lg uppercase text-mafia-crimson tracking-wide">
                A Player Was Eliminated
              </h1>
              <p className="font-body-md text-body-md text-on-surface-faint">
                <strong className="text-on-surface text-body-lg font-body-lg">
                  {result.killed?.name}
                </strong>{" "}
                was killed in the night.
              </p>
            </div>
          </>
        ) : result.saved ? (
          <>
            <div className="w-24 h-24 rounded-full bg-surface-deep border border-success flex items-center justify-center text-success shadow-[0_0_15px_color-mix(in_srgb,var(--color-success)_30%,transparent)]">
              <HeartPulse className="w-12 h-12" />
            </div>
            <div className="space-y-sm">
              <h1 className="font-headline-lg text-headline-lg uppercase text-success tracking-wide">
                The Night Was Silent
              </h1>
              <p className="font-body-md text-body-md text-on-surface-faint">
                Everyone survived the night.
              </p>
            </div>
          </>
        ) : (
          <>
            <div className="w-24 h-24 rounded-full bg-surface-deep border border-border-interactive flex items-center justify-center text-primary-soft shadow-ice-glow">
              <HeartPulse className="w-12 h-12 opacity-50" />
            </div>
            <div className="space-y-sm">
              <h1 className="font-headline-lg text-headline-lg uppercase text-primary tracking-wide">
                Peaceful Night
              </h1>
              <p className="font-body-md text-body-md text-on-surface-faint">
                No one was eliminated tonight.
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
