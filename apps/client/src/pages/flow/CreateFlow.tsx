import * as React from "react"
import { useNavigate } from "react-router-dom"
import { NameEntry } from "@/pages/NameEntry"
import { socketClient } from "@/net/socketClient"
import { useGameStore } from "@/game/gameStore"

function randomAvatarId() {
  return Math.floor(Math.random() * 15) + 1
}

export default function CreateFlow() {
  const navigate = useNavigate()
  const roomCode = useGameStore((s) => s.roomCode)
  const lastError = useGameStore((s) => s.lastError)
  const clearError = useGameStore((s) => s.clearError)
  const [submitted, setSubmitted] = React.useState(false)

  React.useEffect(() => {
    if (submitted && roomCode) navigate(`/room/${roomCode}`)
  }, [submitted, roomCode, navigate])

  const handleComplete = (name: string) => {
    clearError()
    setSubmitted(true)
    socketClient.emit("room:create", { playerName: name, avatarId: randomAvatarId() })
  }

  return (
    <NameEntry
      state={submitted && lastError ? "error" : "default"}
      errorMsg={lastError?.message}
      suggestion={lastError?.suggestedName}
      onNameComplete={handleComplete}
    />
  )
}
