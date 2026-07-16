import * as React from "react"
import { useNavigate, useParams } from "react-router-dom"
import { CodeEntry } from "@/pages/CodeEntry"
import { NameEntry } from "@/pages/NameEntry"
import { socketClient } from "@/net/socketClient"
import { useGameStore } from "@/game/gameStore"
import { ROOM_CODE_LENGTH } from "@mafia/types"

function randomAvatarId() {
  return Math.floor(Math.random() * 15) + 1
}

type Step = "code" | "name"

export default function JoinFlow() {
  const navigate = useNavigate()
  const { code: prefilledCode } = useParams<{ code?: string }>()
  const roomCode = useGameStore((s) => s.roomCode)
  const lastError = useGameStore((s) => s.lastError)
  const clearError = useGameStore((s) => s.clearError)

  const [step, setStep] = React.useState<Step>("code")
  const [code, setCode] = React.useState((prefilledCode ?? "").toUpperCase().slice(0, ROOM_CODE_LENGTH))
  const [codeState, setCodeState] = React.useState<"empty" | "validating" | "error">("empty")
  const [codeError, setCodeError] = React.useState("")
  const [submitted, setSubmitted] = React.useState(false)

  const checkCode = React.useCallback((value: string) => {
    setCodeState("validating")
    socketClient.emit("room:check", { code: value }, (res) => {
      if (!res.exists) {
        setCodeError("No room with that code. Check with the host.")
        setCodeState("error")
        return
      }
      if (res.status === "full") {
        setCodeError("That room is full.")
        setCodeState("error")
        return
      }
      if (res.status === "in_game" || res.status === "finished") {
        setCodeError("That game has already started.")
        setCodeState("error")
        return
      }
      setCode(value)
      setStep("name")
    })
  }, [])

  // A QR-scanned deep link arrives with a prefilled code — validate immediately
  // instead of making the player retype and press the button.
  React.useEffect(() => {
    if (prefilledCode && prefilledCode.length === ROOM_CODE_LENGTH) {
      checkCode(prefilledCode.toUpperCase())
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  React.useEffect(() => {
    if (submitted && roomCode) navigate(`/room/${roomCode}`)
  }, [submitted, roomCode, navigate])

  const handleNameComplete = (name: string) => {
    clearError()
    setSubmitted(true)
    socketClient.emit("room:join", { code, playerName: name, avatarId: randomAvatarId() })
  }

  if (step === "code") {
    return (
      <CodeEntry
        state={codeState}
        code={code}
        errorMsg={codeError}
        onCodeChange={(value) => {
          setCode(value)
          if (codeState === "error") setCodeState("empty")
        }}
        onCodeComplete={checkCode}
      />
    )
  }

  return (
    <NameEntry
      state={submitted && lastError ? "error" : "default"}
      errorMsg={lastError?.message}
      suggestion={lastError?.suggestedName}
      onNameComplete={handleNameComplete}
    />
  )
}
