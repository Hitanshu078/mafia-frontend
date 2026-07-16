import type { VoteResult } from "@mafia/types"
import { Header } from "@/components/ui/header"
import { Users, Gavel, Scale } from "lucide-react"
import { useGameStore } from "@/game/gameStore"

export interface VoteResultsProps {
  devResult?: VoteResult
}

export default function VoteResults({ devResult }: VoteResultsProps) {
  const storeResult = useGameStore((s) => s.voteResult)
  const result: VoteResult = devResult || storeResult || {
    tally: {},
    eliminated: null,
    tie: false,
    allAbstained: false,
  }

  return (
    <div className="flex flex-col h-[100dvh] bg-surface text-on-surface">
      <Header
        left={<span className="font-code-md text-code-md text-on-surface-faint">VERDICT</span>}
      />
      <div className="flex-1 flex flex-col items-center justify-center p-xl gap-xl text-center">
        {result.eliminated ? (
          <>
            <div className="w-24 h-24 rounded-full bg-surface-deep border border-mafia-crimson flex items-center justify-center text-mafia-crimson shadow-mafia-glow">
              <Gavel className="w-12 h-12" />
            </div>
            <div className="space-y-sm">
              <h1 className="font-headline-lg text-headline-lg uppercase text-mafia-crimson tracking-wide">
                Guilty
              </h1>
              <p className="font-body-md text-body-md text-on-surface-faint">
                The town has voted to eliminate <strong className="text-on-surface text-body-lg font-body-lg">{result.eliminated.name}</strong>.
              </p>
            </div>
          </>
        ) : result.allAbstained ? (
          <>
            <div className="w-24 h-24 rounded-full bg-surface-deep border border-border-interactive flex items-center justify-center text-primary-soft">
              <Users className="w-12 h-12 opacity-50" />
            </div>
            <div className="space-y-sm">
              <h1 className="font-headline-lg text-headline-lg uppercase text-on-surface tracking-wide">
                Abstained
              </h1>
              <p className="font-body-md text-body-md text-on-surface-faint">
                The town chose not to vote today. No one is eliminated.
              </p>
            </div>
          </>
        ) : result.tie ? (
          <>
            <div className="w-24 h-24 rounded-full bg-surface-deep border border-warning flex items-center justify-center text-warning shadow-[0_0_15px_color-mix(in_srgb,var(--color-warning)_30%,transparent)]">
              <Scale className="w-12 h-12" />
            </div>
            <div className="space-y-sm">
              <h1 className="font-headline-lg text-headline-lg uppercase text-warning tracking-wide">
                Hung Jury
              </h1>
              <p className="font-body-md text-body-md text-on-surface-faint">
                The vote was tied. No one is eliminated.
              </p>
            </div>
          </>
        ) : (
          <>
            <div className="w-24 h-24 rounded-full bg-surface-deep border border-border-interactive flex items-center justify-center text-primary-soft">
              <Scale className="w-12 h-12 opacity-50" />
            </div>
            <div className="space-y-sm">
              <h1 className="font-headline-lg text-headline-lg uppercase text-on-surface tracking-wide">
                No Consensus
              </h1>
              <p className="font-body-md text-body-md text-on-surface-faint">
                No one was eliminated.
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
