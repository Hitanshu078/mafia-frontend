
import { Header } from "@/components/ui/header"
import { Menu, Settings, Lightbulb, XCircle, Building2, AlertTriangle } from "lucide-react"

export interface CountdownProps {
  secondsLeft: number
  onCancel?: () => void
}

export function Countdown({ secondsLeft, onCancel }: CountdownProps) {
  // Determine which screen to show based on secondsLeft
  // Assuming total time is 17 seconds (17 down to 0)
  // Screen 1: Countdown (0-10s in the board means 17-7s remaining?)
  // Wait, let's just use the seconds directly. 
  // If secondsLeft > 7: Countdown
  // If secondsLeft > 2: Welcome
  // If secondsLeft <= 2: Hide Phone
  let stage: 'countdown' | 'welcome' | 'hide' = 'countdown'
  if (secondsLeft <= 7 && secondsLeft > 2) stage = 'welcome'
  if (secondsLeft <= 2) stage = 'hide'

  return (
    <div className="relative w-full h-full bg-surface-deep overflow-hidden flex flex-col items-center justify-center font-body-md">
      <Header
        className="fixed top-0 bg-surface-deep/80 backdrop-blur-md shadow-md shadow-mafia-deep/10"
        left={<button className="text-on-surface-secondary min-w-tap-target min-h-tap-target p-sm rounded flex items-center justify-center hover:bg-surface-card-elevated transition-colors"><Menu className="w-6 h-6" /></button>}
        right={<button className="text-on-surface-secondary min-w-tap-target min-h-tap-target p-sm rounded flex items-center justify-center hover:bg-surface-card-elevated transition-colors"><Settings className="w-6 h-6" /></button>}
      />

      <main className="flex-1 w-full flex flex-col pt-24 pb-safe px-gutter max-w-md mx-auto min-h-[calc(100vh-80px)] items-stretch">
        
        {stage === 'countdown' && (
          <section className="flex-1 relative bg-surface-deep border border-border-strong rounded-lg overflow-hidden flex flex-col items-center justify-between p-lg min-h-[600px] shadow-[inset_0_0_150px_color-mix(in_srgb,var(--color-ink)_90%,transparent)]">
            {/* Grain */}

            
            <div className="w-full flex justify-between items-center relative z-20">
              <span className="font-label-sm text-label-sm text-on-surface-faint tracking-widest uppercase">Phase 01</span>
              <span className="font-code-md text-code-md text-primary bg-primary/10 px-sm py-xs border border-primary/30">T-0:{secondsLeft.toString().padStart(2, '0')}</span>
            </div>

            <div className="relative z-20 p-xl flex items-center justify-center mb-xl mt-xl border-[2px] border-primary before:absolute before:w-4 before:h-4 before:border-[2px] before:border-primary before:-top-[2px] before:-left-[2px] before:border-r-0 before:border-b-0 after:absolute after:w-4 after:h-4 after:border-[2px] after:border-primary after:-bottom-[2px] after:-right-[2px] after:border-l-0 after:border-t-0">
              <div className="absolute inset-0 bg-primary/5 shadow-[0_0_15px_color-mix(in_srgb,var(--color-primary-soft)_30%,transparent)]"></div>
              <div className="font-headline-display text-headline-display text-primary tracking-tighter">
                {secondsLeft}
              </div>
            </div>

            <div className="relative z-20 w-full bg-surface-card-elevated border border-border-subtle p-md mt-auto mb-lg before:absolute before:top-0 before:left-0 before:w-full before:h-px before:bg-gradient-to-r before:from-transparent before:via-primary/50 before:to-transparent">
              <div className="flex items-start gap-md">
                <Lightbulb className="w-6 h-6 text-primary-soft mt-xs" />
                <div>
                  <h3 className="font-label-lg text-label-lg text-primary-soft mb-xs uppercase">Detective Tip</h3>
                  <p className="font-body-sm text-body-sm text-on-surface-secondary">Your scan reveals if a player is MAFIA or INNOCENT.</p>
                </div>
              </div>
            </div>

            <button 
              className="relative z-20 w-full bg-surface-panel border border-border-strong py-md flex items-center justify-center gap-sm group hover:border-primary transition-colors h-tap-target"
              onClick={onCancel}
            >
              <XCircle className="w-6 h-6 text-on-surface-faint group-hover:text-primary transition-colors" />
              <span className="font-label-md text-label-md text-on-surface-faint group-hover:text-primary uppercase tracking-widest transition-colors">Cancel Launch</span>
            </button>
          </section>
        )}

        {stage === 'welcome' && (
          <section className="flex-1 relative bg-surface-deep border border-border-strong rounded-lg overflow-hidden flex flex-col items-center justify-center p-lg min-h-[600px] shadow-[inset_0_0_150px_color-mix(in_srgb,var(--color-ink)_90%,transparent)]">

             
             <div className="relative z-20 w-full border-y-[2px] border-primary py-xl bg-surface-canvas/50 backdrop-blur-sm flex flex-col items-center justify-center gap-md">
                <div className="absolute inset-0 flex items-center justify-center opacity-20 pointer-events-none">
                  <Building2 className="w-48 h-48 text-primary" strokeWidth={1} />
                </div>
                <h2 className="font-label-lg text-label-lg text-primary tracking-[0.3em] uppercase mb-sm text-center relative z-10">Prepare for entry</h2>
                <h1 className="font-headline-hero text-headline-hero text-on-surface uppercase text-center leading-none tracking-tight relative z-10 shadow-[0_0_15px_color-mix(in_srgb,var(--color-primary-soft)_30%,transparent)] px-md drop-shadow-[0_0_10px_color-mix(in_srgb,var(--color-ink)_80%,transparent)]">
                    Welcome To<br/>The City
                </h1>
                <div className="w-16 h-1 bg-primary mt-lg relative z-10"></div>
             </div>
             <div className="absolute top-lg bottom-lg left-lg w-px bg-border-subtle z-10"></div>
             <div className="absolute top-lg bottom-lg right-lg w-px bg-border-subtle z-10"></div>
          </section>
        )}

        {stage === 'hide' && (
          <section className="flex-1 relative bg-surface-deep border-2 border-mafia-crimson rounded-lg overflow-hidden flex flex-col items-center justify-center p-lg shadow-[inset_0_0_150px_color-mix(in_srgb,var(--color-ink)_90%,transparent),0_0_20px_color-mix(in_srgb,var(--color-mafia-crimson)_40%,transparent)] min-h-[600px]">

            <div className="absolute inset-0 bg-mafia-crimson/5 animate-pulse z-0"></div>

            <div className="relative z-20 w-full max-w-[280px] p-xl flex flex-col items-center justify-center bg-surface-card/80 backdrop-blur-sm border border-mafia-crimson/30 before:absolute before:w-4 before:h-4 before:border-2 before:border-mafia-crimson before:-top-0.5 before:-left-0.5 before:border-r-0 before:border-b-0 after:absolute after:w-4 after:h-4 after:border-2 after:border-mafia-crimson after:-bottom-0.5 after:-right-0.5 after:border-l-0 after:border-t-0">
              <div className="absolute -top-3 left-md bg-surface-deep px-sm border border-mafia-crimson">
                <span className="font-label-sm text-label-sm text-mafia-crimson uppercase tracking-widest font-bold">Alarm</span>
              </div>

              <div className="relative w-24 h-24 mb-xl flex items-center justify-center">
                <div className="absolute inset-0 border-4 border-mafia-crimson rounded-full opacity-50"></div>
                <div className="absolute inset-2 border-2 border-mafia-crimson rounded-full opacity-70"></div>
                <AlertTriangle className="w-12 h-12 text-mafia-crimson relative z-10" fill="currentColor" />
              </div>

              <h2 className="font-headline-md text-headline-md text-on-surface uppercase text-center mb-sm">Hide Phone</h2>
              <p className="font-body-md text-body-md text-on-surface-secondary text-center border-t border-border-subtle pt-md mt-sm">
                  Keep your role secret. The game begins immediately after role assignment.
              </p>
            </div>

            <div className="absolute bottom-0 left-0 w-full h-1 bg-surface-canvas">
              <div className="h-full bg-mafia-crimson w-3/4"></div>
            </div>
          </section>
        )}

      </main>
    </div>
  )
}
