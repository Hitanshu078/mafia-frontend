import * as React from "react"
import { applyFixture, fixtures } from "@/dev/fixtures"
import { useGameStore } from "@/game/gameStore"
import HotRoom from "@/pages/HotRoom"
import { Landing } from "@/pages/Landing"
import { CodeEntry } from "@/pages/CodeEntry"
import { NameEntry } from "@/pages/NameEntry"
import { Countdown } from "@/pages/Countdown"
import { RoleReveal } from "@/pages/RoleReveal"
import Night from "@/pages/Night"
import Dawn from "@/pages/Dawn"
import Discussion from "@/pages/Discussion"
import Voting from "@/pages/Voting"
import VoteResults from "@/pages/VoteResults"
import GameOver from "@/pages/GameOver"
import Spectator from "@/pages/Spectator"
import Overlays from "@/pages/Overlays"

export default function DevScreens() {
  const [activeFixture, setActiveFixture] = React.useState<string | null>(null)
  
  const handleSelectFixture = (name: string) => {
    setActiveFixture(name)
    const storeActions = useGameStore.getState()
    applyFixture(name, storeActions)
  }

  // Very simple routing based on store state could go here, but for now we just render Hot Room if phase is lobby.
  // In a real flow, a global App router would read phase and render the correct screen.
  // For the dev harness, we can either wrap a dummy router or just render HotRoom directly.
  
  if (activeFixture) {
    return (
      <div className="relative w-full h-full flex flex-col bg-surface-deep text-on-surface">
        <div className="absolute top-2 left-2 z-[9999]">
          <button 
            className="bg-primary text-on-primary px-md py-xs text-label-sm rounded-sm font-label-sm"
            onClick={() => setActiveFixture(null)}
          >
            ← Back to Index
          </button>
        </div>
        <div className="flex-1 overflow-hidden relative">
           {/* Screen Router purely based on store state for Dev */}
           <DevRouter fixtureName={activeFixture} />

        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-surface-canvas text-on-surface p-page-desktop">
      <h1 className="font-headline-lg mb-xl">Dev Screens Harness</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-md">
        {Object.keys(fixtures).map((name) => (
          <button
            key={name}
            className="p-md text-left bg-surface-card border border-border-subtle rounded-md hover:border-border-interactive transition-colors"
            onClick={() => handleSelectFixture(name)}
          >
            <span className="font-label-lg">{name}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

function DevRouter({ fixtureName }: { fixtureName: string | null }) {
  const { phase } = useGameStore()
  
  if (fixtureName?.startsWith('Landing:')) {
    const variant = fixtureName.split(': ')[1].toLowerCase().replace(' ', '-') as any
    return <Landing variant={variant} />
  }

  if (fixtureName?.startsWith('Code Entry:')) {
    const state = fixtureName.split(': ')[1].toLowerCase() as any
    const code = state === 'empty' ? '' : state === 'validating' ? 'X' : state === 'error' ? 'XK9Z2' : 'X79Q0'
    return <CodeEntry state={state} code={code} />
  }

  if (fixtureName?.startsWith('Name Entry:')) {
    const state = fixtureName.split(': ')[1].toLowerCase() as any
    return <NameEntry state={state} name="GHOST_PRO" />
  }

  if (fixtureName?.startsWith('Countdown:')) {
    const seconds = parseInt(fixtureName.split(': ')[1].split('s')[0], 10)
    return <Countdown secondsLeft={seconds} />
  }

  if (fixtureName?.startsWith('Night:')) {
    const parts = fixtureName.split(': ')[1].trim().toLowerCase().split(' ')
    const role = parts[0] as "mafia" | "doctor" | "detective" | "villager"
    const state = parts.slice(1).join('_') || 'default'
    return <Night devRole={role} devState={state} />
  }

  if (fixtureName?.startsWith('Role Reveal:')) {
    const parts = fixtureName.split(': ')[1].toLowerCase().split(' ')
    const role = parts[0] as any
    const ack = parts.includes('(ack)')
    const isSyndicate2 = fixtureName.includes('2 Mafia')
    const isSyndicate3 = fixtureName.includes('3 Mafia')
    
    let allies: { id: string; name: string; avatarId: number }[] = []
    if (isSyndicate2) allies = [{ id: 'don-vito', name: 'DON VITO', avatarId: 4 }]
    if (isSyndicate3) allies = [{ id: 'don-vito', name: 'DON VITO', avatarId: 4 }, { id: 'luca-brasi', name: 'LUCA BRASI', avatarId: 7 }]
    
    return <RoleReveal role={role} isAcknowledged={ack} allies={allies} />
  }

  if (fixtureName?.startsWith('Dawn:')) {
    return (
      <Dawn 
        devResult={{
          killed: fixtureName.includes("Kill") ? { id: 'p2', name: 'GUEST_A', role: 'villager' } : null,
          saved: fixtureName.includes("Saved"),
        }}
      />
    )
  }

  if (fixtureName?.startsWith('Discussion:')) {
    return <Discussion />
  }

  if (fixtureName?.startsWith('Voting:')) {
    return (
      <Voting 
        devVotesIn={fixtureName.includes("Full") ? 15 : 4}
        devTotalVoters={15}
      />
    )
  }

  if (fixtureName?.startsWith('Vote Results:')) {
    return (
      <VoteResults 
        devResult={{
          tally: {},
          eliminated: fixtureName.includes("Guilty") ? { id: 'p2', name: 'GUEST_A', role: 'mafia' } : null,
          tie: fixtureName.includes("Tie"),
          allAbstained: fixtureName.includes("Abstained")
        }}
      />
    )
  }

  if (fixtureName?.startsWith('Game Over:')) {
    return (
      <GameOver 
        devPayload={{
          winner: fixtureName.includes("Mafia") ? "mafia" : "city",
          roles: { p1: 'mafia', p2: 'mafia', p3: 'villager', p4: 'doctor', p5: 'detective' },
          leaderboard: ['PLAYER_01', 'GUEST_A', 'SHADOW'],
          rounds: 5
        }}
      />
    )
  }

  if (fixtureName?.startsWith('Spectator:')) {
    return <Spectator />
  }

  if (fixtureName?.startsWith('Overlays:')) {
    return <Overlays />
  }

  if (phase === 'lobby') {
    return <HotRoom />
  }
  
  // Future phases...
  
  return <div className="p-xl text-center">Unimplemented Phase: {phase}</div>
}
