import * as React from "react"
import { useNavigate } from "react-router-dom"
import { useGameStore } from "@/game/gameStore"
import { socketClient } from "@/net/socketClient"
import HotRoom from "@/pages/HotRoom"
import { Countdown } from "@/pages/Countdown"
import { RoleReveal } from "@/pages/RoleReveal"
import Night from "@/pages/Night"
import Dawn from "@/pages/Dawn"
import Discussion from "@/pages/Discussion"
import Voting from "@/pages/Voting"
import VoteResults from "@/pages/VoteResults"
import GameOver from "@/pages/GameOver"
import Spectator from "@/pages/Spectator"

// Phases where a dead player has nothing to do and should see the read-only
// spectator view instead of the (otherwise-identical) live phase screen.
const SPECTATOR_PHASES = new Set(["night", "discussion", "voting"])

export default function GameRoute() {
  const navigate = useNavigate()
  const phase = useGameStore((s) => s.phase)
  const roomCode = useGameStore((s) => s.roomCode)
  const myPlayerId = useGameStore((s) => s.myPlayerId)
  const players = useGameStore((s) => s.players)
  const countdownSeconds = useGameStore((s) => s.countdownSeconds)
  const myRole = useGameStore((s) => s.myRole)
  const myAllies = useGameStore((s) => s.myAllies)

  const [acked, setAcked] = React.useState(false)

  React.useEffect(() => {
    if (phase === "role_reveal") setAcked(false)
  }, [phase, myRole])

  React.useEffect(() => {
    if (!roomCode) navigate("/", { replace: true })
  }, [roomCode, navigate])

  if (!roomCode) return null

  const myPlayer = players.find((p) => p.id === myPlayerId)
  const isDead = myPlayer ? !myPlayer.isAlive : false

  if (isDead && SPECTATOR_PHASES.has(phase)) {
    return <Spectator />
  }

  switch (phase) {
    case "lobby":
      return <HotRoom />

    case "countdown":
      return (
        <Countdown
          secondsLeft={countdownSeconds ?? 0}
          onCancel={() => socketClient.emit("game:cancel_start")}
        />
      )

    case "role_reveal":
      return (
        <RoleReveal
          role={myRole ?? "villager"}
          allies={(myAllies ?? []).map((a) => a.name)}
          isAcknowledged={acked}
          onAcknowledge={() => {
            setAcked(true)
            socketClient.emit("game:acknowledge_role")
          }}
        />
      )

    case "night":
      return <Night />

    case "dawn":
      return <Dawn />

    case "discussion":
      return <Discussion />

    case "voting":
      return <Voting />

    case "vote_results":
      return <VoteResults />

    case "game_over":
      return <GameOver />

    default:
      return null
  }
}
