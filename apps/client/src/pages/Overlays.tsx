import * as React from "react"
import { Header } from "@/components/ui/header"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { SettingsDialog } from "@/components/overlays/SettingsDialog"
import { RulesDialog } from "@/components/overlays/RulesDialog"
import { QRDialog } from "@/components/overlays/QRDialog"
import { KickDialog } from "@/components/overlays/KickDialog"

export default function Overlays() {
  const { toast } = useToast()
  
  const [activeOverlay, setActiveOverlay] = React.useState<"none" | "settings" | "rules" | "qr" | "kick">("none")

  return (
    <div className="relative w-full h-full min-h-[100dvh] bg-surface flex flex-col p-gutter gap-lg">
      <Header left={<span className="font-code-md">OVERLAYS SHOWCASE</span>} />
      
      <div className="flex flex-col gap-sm max-w-sm mx-auto w-full mt-xl">
        <Button onClick={() => setActiveOverlay("settings")}>Show Settings</Button>
        <Button onClick={() => setActiveOverlay("rules")}>Show Rules</Button>
        <Button onClick={() => setActiveOverlay("qr")}>Show QR Code</Button>
        <Button onClick={() => setActiveOverlay("kick")}>Show Kick Confirm</Button>
        <Button onClick={() => toast({ title: "Player Joined", description: "JOHNDOE has connected." })}>Show Toast</Button>
      </div>

      <SettingsDialog open={activeOverlay === "settings"} onOpenChange={(open) => !open && setActiveOverlay("none")} />
      <RulesDialog open={activeOverlay === "rules"} onOpenChange={(open) => !open && setActiveOverlay("none")} />
      <QRDialog open={activeOverlay === "qr"} onOpenChange={(open) => !open && setActiveOverlay("none")} code="XK9Z2" />
      <KickDialog 
        open={activeOverlay === "kick"} 
        onOpenChange={(open) => !open && setActiveOverlay("none")} 
        playerName="PLAYER_01" 
        onConfirm={() => console.log("Kicked")} 
      />
    </div>
  )
}
