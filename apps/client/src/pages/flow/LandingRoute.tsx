import * as React from "react"
import { useNavigate } from "react-router-dom"
import { Landing } from "@/pages/Landing"
import { useGameStore } from "@/game/gameStore"
import { socketClient } from "@/net/socketClient"

export default function LandingRoute() {
  const navigate = useNavigate()
  const roomCode = useGameStore((s) => s.roomCode)
  const lastRoomCode = useGameStore((s) => s.lastRoomCode)
  const sessionToken = useGameStore((s) => s.sessionToken)
  const [rejoining, setRejoining] = React.useState(false)

  React.useEffect(() => {
    if (rejoining && roomCode) navigate(`/room/${roomCode}`)
  }, [rejoining, roomCode, navigate])

  const canRejoin = !!(lastRoomCode && sessionToken)

  return (
    <Landing
      variant={canRejoin ? "returning" : "default"}
      roomCode={lastRoomCode ?? undefined}
      onCreateGame={() => navigate("/create")}
      onJoinGame={() => navigate("/join")}
      onRejoin={() => {
        if (!sessionToken) return
        setRejoining(true)
        socketClient.emit("player:rejoin", { sessionToken })
      }}
    />
  )
}
