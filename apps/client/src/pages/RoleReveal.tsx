import { cn } from "@/lib/utils"
import { Header } from "@/components/ui/header"
import { Menu, Fingerprint, EyeOff, CheckCircle } from "lucide-react"
import { BlurFade } from "@/components/magicui/blur-fade"
import { roleIcons } from "@/components/roles/RoleIcons"
import { playerAvatarUrl } from "@/lib/avatar"

export interface RoleRevealAlly {
  id: string
  name: string
  avatarId: number
}

export interface RoleRevealProps {
  role: 'mafia' | 'doctor' | 'detective' | 'villager'
  onAcknowledge?: () => void
  isAcknowledged?: boolean
  allies?: RoleRevealAlly[]
}

export function RoleReveal({ role, onAcknowledge, isAcknowledged = false, allies = [] }: RoleRevealProps) {
  const roleConfig = {
    mafia: {
      title: 'MAFIA',
      desc1: 'Eliminate villagers.',
      desc2: "Don't get caught.",
      color: 'text-mafia-crimson',
      border: 'border-mafia-crimson',
      glow: 'shadow-mafia-glow',
    },
    doctor: {
      title: 'DOCTOR',
      desc1: 'Protect the innocent.',
      desc2: "Save a life each night.",
      color: 'text-primary-soft',
      border: 'border-primary-soft',
      glow: 'shadow-ice-glow',
    },
    detective: {
      title: 'DETECTIVE',
      desc1: 'Investigate suspects.',
      desc2: "Find the Mafia.",
      color: 'text-primary',
      border: 'border-primary',
      glow: 'shadow-blue-glow',
    },
    villager: {
      title: 'VILLAGER',
      desc1: 'Survive.',
      desc2: "Vote out the Mafia.",
      color: 'text-on-surface-secondary',
      border: 'border-border-strong',
      glow: '',
    }
  }

  const config = roleConfig[role]
  const RoleIcon = roleIcons[role]

  return (
    <div className="bg-surface-deep text-on-surface min-h-screen flex flex-col font-body-md overflow-x-hidden relative">
      <Header  
        className="fixed top-0"
        left={<button className="text-primary transition-colors hover:bg-surface-card-elevated p-sm min-w-tap-target min-h-tap-target flex items-center justify-center rounded-full"><Menu className="w-6 h-6" /></button>}
      />

      <main className="flex-grow pt-24 pb-32 px-page-mobile flex flex-col items-center justify-center relative z-10 w-full">

        <div className="relative w-full max-w-sm mt-3xl mb-xl group">
          <div className={cn("absolute inset-0 border-2 rounded bg-surface-card-elevated opacity-90 pointer-events-none z-0", config.border, config.glow)}></div>
          <div className="absolute inset-x-0 top-0 h-[1px] bg-on-surface/20 mx-1 z-10"></div>
          
          <div className="absolute inset-0 z-20 pointer-events-none before:absolute before:w-3 before:h-3 before:border-t-2 before:border-l-2 before:-top-px before:-left-px before:border-primary after:absolute after:w-3 after:h-3 after:border-t-2 after:border-r-2 after:-top-px after:-right-px after:border-primary">
            <div className="absolute inset-0 before:absolute before:w-3 before:h-3 before:border-b-2 before:border-l-2 before:-bottom-px before:-left-px before:border-primary after:absolute after:w-3 after:h-3 after:border-b-2 after:border-r-2 after:-bottom-px after:-right-px after:border-primary"></div>
          </div>

          <div className="relative z-10 p-md flex flex-col items-center justify-between h-[530px] min-h-[400px] border border-border-strong m-sm bg-surface-canvas overflow-hidden">
            
            <div className="absolute inset-0 bg-surface" />
            {/* Icon is centred in the *visible* art area, not the full card — the
                title panel occupies the bottom third and would clip the artwork. */}
            <div className="absolute inset-x-0 top-0 bottom-[36%] flex items-center justify-center">
              <RoleIcon className={cn("h-[82%] w-auto", config.color)} />
            </div>
            
            <div className="absolute inset-0 bg-gradient-to-t from-surface-deep via-surface-deep/80 to-transparent"></div>
            
            <div className="w-full flex justify-between items-start pt-sm px-sm relative z-20">
              <span className={cn("font-code-md text-label-md tracking-widest font-bold", config.color)}>ROLE REVEAL</span>
              <Fingerprint className={cn("w-6 h-6", config.color)} />
            </div>
            
            <div className={cn("relative z-20 w-full text-center pb-lg flex flex-col items-center border-t pt-md mt-auto bg-surface-deep/90 backdrop-blur-sm", config.border)}>
              <h2 className={cn("font-headline-hero text-headline-hero tracking-widest uppercase mb-sm drop-shadow-lg", config.color)}>
                {config.title}
              </h2>
              <p className="font-label-lg text-label-lg text-on-surface-secondary uppercase tracking-widest text-center max-w-[80%] leading-tight">
                {config.desc1}<br/>
                <span className="text-on-surface">{config.desc2}</span>
              </p>
              
              {role === 'mafia' && allies.length > 0 && (
                <div className="mt-md w-full border-t border-mafia-crimson/30 pt-sm">
                  <h3 className="font-label-sm text-label-sm text-mafia-crimson uppercase tracking-widest mb-xs">THE SYNDICATE</h3>
                  <div className="flex flex-col gap-xs items-center">
                    {allies.map((ally, idx) => (
                      <BlurFade key={ally.id} delay={0.25 + idx * 0.15} inView>
                        <span className="flex items-center gap-xs">
                          <img src={playerAvatarUrl(ally.avatarId)} alt="" className="w-5 h-5 rounded-full" />
                          <span className="font-body-md text-body-md text-on-surface">{ally.name}</span>
                        </span>
                      </BlurFade>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <div className="fixed bottom-0 left-0 w-full p-md pb-safe bg-gradient-to-t from-surface-deep via-surface-deep/90 to-transparent z-40 flex flex-col items-center">
        <button 
          className={cn(
            "w-full max-w-sm h-[56px] font-label-lg text-label-lg uppercase tracking-widest rounded flex justify-center items-center gap-sm active:scale-95 transition-transform",
            isAcknowledged 
              ? "bg-surface-panel border border-primary text-primary shadow-ice-glow opacity-80" 
              : "bg-primary text-ink shadow-blue-glow"
          )}
          onClick={onAcknowledge}
          disabled={isAcknowledged}
        >
          {isAcknowledged ? (
            <CheckCircle className="w-6 h-6" />
          ) : (
            <EyeOff className="w-6 h-6" />
          )}
          {isAcknowledged ? 'Acknowledged' : 'Acknowledge Role'}
        </button>
        {isAcknowledged && (
          <p className="mt-md font-body-sm text-body-sm text-on-surface-faint">Waiting for other players...</p>
        )}
      </div>
    </div>
  )
}
