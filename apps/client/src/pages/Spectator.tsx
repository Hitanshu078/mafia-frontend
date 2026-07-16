import { useGameStore } from "@/game/gameStore"
import { PlayerCard } from "@/components/ui/player-card"
import { Header } from "@/components/ui/header"
import { Eye } from "lucide-react"

export default function Spectator() {
  const { players, phase } = useGameStore()

  return (
    <div className="relative w-full h-full min-h-[100dvh] bg-surface flex flex-col grayscale opacity-80">
      <Header  
        className="sticky top-0"
        left={<span className="font-code-md text-code-md text-on-surface-faint">SPECTATING</span>}
        center={
          <div className="flex items-center gap-xs text-primary-soft">
            <Eye className="w-5 h-5" />
            <span className="font-code-md text-code-md uppercase tracking-widest">{phase}</span>
          </div>
        }
      />

      <main className="flex-1 px-gutter pt-lg pb-xl overflow-y-auto max-w-full w-full mx-auto pointer-events-none">
        <div className="flex flex-col items-center mb-xl gap-sm text-center">
          <h1 className="font-headline-md text-headline-md uppercase text-on-surface tracking-wide">
            You Are Dead
          </h1>
          <p className="font-body-md text-body-md text-on-surface-faint">
            Watch the rest of the game unfold. Do not speak.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-sm">
          {players.map((p) => (
            <PlayerCard key={p.id} player={p} />
          ))}
        </div>
      </main>
    </div>
  )
}
