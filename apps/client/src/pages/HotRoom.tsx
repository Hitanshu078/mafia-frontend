
import * as React from "react"
import { useGameStore } from "@/game/gameStore"
import { MIN_PLAYERS, MAX_PLAYERS } from "@mafia/types"
import { PlayerCard } from "@/components/ui/player-card"
import { RoomCodeChip } from "@/components/ui/room-code-chip"
import { Button } from "@/components/ui/button"
import { Header } from "@/components/ui/header"
import { Menu } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { SettingsDialog } from "@/components/overlays/SettingsDialog"
import { RulesDialog } from "@/components/overlays/RulesDialog"
import { QRDialog } from "@/components/overlays/QRDialog"
import { KickDialog } from "@/components/overlays/KickDialog"
import { socketClient } from "@/net/socketClient"

export default function HotRoom() {
  const { roomCode, players, myPlayerId, settings } = useGameStore()

  const isHost = players.find(p => p.id === myPlayerId)?.isHost ?? false;

  const [menuOpen, setMenuOpen] = React.useState(false);
  const [settingsOpen, setSettingsOpen] = React.useState(false);
  const [rulesOpen, setRulesOpen] = React.useState(false);
  const [qrOpen, setQrOpen] = React.useState(false);
  const [kickTarget, setKickTarget] = React.useState<{id: string, name: string} | null>(null);

  const playersNeeded = Math.max(0, MIN_PLAYERS - players.length)
  const canStart = players.length >= MIN_PLAYERS

  return (
    <div className="relative w-full h-full min-h-[100dvh] bg-surface flex flex-col">
      {/* Top App Bar */}
      <Header  
        className="sticky top-0"
        left={
          <button 
            onClick={() => setMenuOpen(true)}
            className="text-primary hover:bg-surface-card-elevated p-sm min-w-tap-target min-h-tap-target flex items-center justify-center rounded-full transition-colors"
          >
            <Menu className="w-6 h-6 shrink-0" />
          </button>
        }
      />

      <main className="flex-1 px-gutter pt-lg pb-xl overflow-y-auto max-w-full w-full mx-auto">
        {/* Room Code Header */}
        <div className="flex flex-col items-center mb-lg">
          <h2 className="font-label-sm text-label-sm text-on-surface-faint uppercase tracking-widest mb-xs">
            Room Code
          </h2>
          {roomCode && (
            <div onClick={() => setQrOpen(true)} className="cursor-pointer">
              <RoomCodeChip code={roomCode} />
            </div>
          )}
          <p className="font-body-sm text-body-sm text-on-surface-secondary mt-sm">
            {players.length} / {MAX_PLAYERS} Players
          </p>
        </div>

        {/* Player Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-sm">
          {players.map((p) => (
            <PlayerCard 
              key={p.id} 
              player={p} 
              onKick={isHost && !p.isHost ? (id, name) => setKickTarget({id, name}) : undefined} 
            />
          ))}
          {/* Empty Slots: For Hot Room, render just one empty slot if not full to suggest you can invite more */}
          {players.length < MAX_PLAYERS && (
            <PlayerCard isEmpty />
          )}
        </div>
      </main>

      {/* Bottom Action */}
      {isHost && (
        <div className="fixed bottom-0 left-0 w-full p-gutter bg-surface-panel border-t border-border-strong pb-[max(16px,env(safe-area-inset-bottom))] z-50">
          <div className="max-w-full mx-auto">
            <Button
              className="w-full uppercase tracking-widest"
              variant={canStart ? "primary" : "secondary"}
              disabled={!canStart}
              onClick={() => socketClient.emit("game:start")}
            >
              {canStart ? "Start Game" : `Need ${playersNeeded} More`}
            </Button>
          </div>
        </div>
      )}

      {/* Overlays */}
      <Dialog open={menuOpen} onOpenChange={setMenuOpen}>
        <DialogContent className="sm:max-w-xs text-center">
          <DialogHeader>
            <DialogTitle className="uppercase text-primary">Menu</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-sm mt-md">
            {isHost && (
              <Button onClick={() => { setMenuOpen(false); setSettingsOpen(true); }}>
                Room Settings
              </Button>
            )}
            <Button variant={isHost ? "secondary" : "primary"} onClick={() => { setMenuOpen(false); setRulesOpen(true); }}>
              How to Play
            </Button>
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setMenuOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <SettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} settings={settings} />
      <RulesDialog open={rulesOpen} onOpenChange={setRulesOpen} />
      {roomCode && <QRDialog open={qrOpen} onOpenChange={setQrOpen} code={roomCode} />}
      <KickDialog
        open={!!kickTarget}
        onOpenChange={(open) => !open && setKickTarget(null)}
        playerName={kickTarget?.name || ""}
        onConfirm={() => kickTarget && socketClient.emit("room:kick", { targetId: kickTarget.id })}
      />
    </div>
  )
}
