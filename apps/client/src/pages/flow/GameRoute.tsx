import * as React from "react"
import { useNavigate } from "react-router-dom"
import { AnimatePresence, motion } from "motion/react"
import { useGameStore } from "@/game/gameStore"
import { socketClient } from "@/net/socketClient"
import { motionBase } from "@/styles/motion"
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
  const showSpectator = isDead && SPECTATOR_PHASES.has(phase)

  function renderPhase(): React.ReactNode {
    if (showSpectator) return <Spectator />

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
            allies={(myAllies ?? []).map((a) => ({
              id: a.id,
              name: a.name,
              avatarId: players.find((p) => p.id === a.id)?.avatarId ?? 1,
            }))}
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

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={`${phase}-${showSpectator}`}
        initial={{ opacity: 0, scale: 0.98, filter: "blur(6px)" }}
        animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
        exit={{ opacity: 0, scale: 1.02, filter: "blur(6px)" }}
        transition={{ duration: motionBase / 1000, ease: "easeInOut" }}
        className="w-full min-h-[100dvh]"
      >
        {renderPhase()}
      </motion.div>
    </AnimatePresence>
  )
}
