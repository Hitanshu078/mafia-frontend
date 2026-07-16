import * as React from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Header } from "@/components/ui/header"
import { Settings } from "lucide-react"

export interface CodeEntryProps {
  state?: 'empty' | 'validating' | 'error' | 'scanner'
  code?: string
  errorMsg?: string
  onCodeChange?: (code: string) => void
  onCodeComplete?: (code: string) => void
}

const CODE_PATTERN = /^[A-Za-z0-9]*$/

export function CodeEntry({
  state = 'empty',
  code = '',
  errorMsg = 'No room with code. Check with the host.',
  onCodeChange,
  onCodeComplete
}: CodeEntryProps) {
  const isError = state === 'error'
  const isValidating = state === 'validating'
  const isScanner = state === 'scanner'
  const inputRef = React.useRef<HTMLInputElement>(null)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.value.toUpperCase().slice(0, 5)
    if (CODE_PATTERN.test(next)) onCodeChange?.(next)
  }

  return (
    <div className="relative w-full h-full bg-surface-deep overflow-hidden flex flex-col">
      {/* Top AppBar */}
      <Header 
        className="sticky top-0"
        left={<span className="font-code-md text-code-md text-on-surface-faint">JOIN GAME</span>}
        right={<button className="text-on-surface-secondary min-w-tap-target min-h-tap-target p-sm rounded flex items-center justify-center hover:bg-surface-card-elevated transition-colors"><Settings className="w-6 h-6" /></button>}
      />

      <main className="flex-1 flex flex-col pt-3xl px-page-mobile pb-3xl max-w-lg mx-auto w-full relative z-10 mt-xl">
        <div className="flex flex-col flex-1 z-10 justify-center">
          <div className="text-center mb-xl">
            <h2 className="font-headline-lg text-headline-lg text-on-surface uppercase mb-sm drop-shadow-md">ENTER ROOM CODE</h2>
            <p className="font-body-md text-body-md text-on-surface-secondary">Get the 5-character code from your host.</p>
          </div>

          <div className="space-y-3xl flex flex-col items-center w-full">
            <div className="w-full max-w-[320px] flex flex-col items-center">
              <div
                className="relative flex gap-sm justify-center w-full mb-md"
                onClick={() => inputRef.current?.focus()}
              >
                <input
                  ref={inputRef}
                  value={code}
                  onChange={handleChange}
                  autoFocus
                  disabled={isValidating}
                  inputMode="text"
                  maxLength={5}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  aria-label="Room code"
                />
                {Array.from({ length: 5 }).map((_, i) => {
                  const char = code[i] || ''
                  return (
                    <div
                      key={i}
                      className={cn(
                        "w-12 h-16 flex items-center justify-center border bg-surface-panel rounded-sm font-code-lg text-code-lg transition-colors pointer-events-none",
                        isError ? "border-mafia-crimson text-mafia-crimson shadow-mafia-glow" :
                        isValidating || char !== '' ? "border-primary-soft text-primary shadow-ice-glow" :
                        "border-border-subtle text-on-surface"
                      )}
                    >
                      {char}
                    </div>
                  )
                })}
              </div>

              {isValidating && (
                <div className="flex items-center gap-sm text-primary-soft font-label-md text-label-md mb-md">
                  <span className="animate-spin">🌀</span>
                  <span>Checking room...</span>
                </div>
              )}

              {isError && (
                <div className="flex items-start gap-sm text-mafia-crimson bg-mafia-crimson/10 border border-mafia-crimson/30 p-sm rounded-sm w-full mb-md">
                  <span className="font-body-sm text-body-sm">{errorMsg}</span>
                </div>
              )}

              {isScanner ? (
                <div className="w-full mt-xl border-t border-border-subtle pt-xl relative flex flex-col items-center">
                  <div className="absolute -top-3 bg-surface-deep px-md text-on-surface-faint font-label-sm text-label-sm uppercase tracking-widest">OR</div>
                  <button className="w-full h-20 bg-surface-panel border border-border-strong rounded-sm flex items-center justify-center gap-md hover:bg-surface-card-elevated hover:border-border-interactive transition-all">
                    <span className="font-label-lg text-label-lg text-on-surface uppercase tracking-wider group-hover:text-primary">SCAN QR CODE</span>
                  </button>
                </div>
              ) : (
                <Button 
                  variant="secondary"
                  className={cn("w-full uppercase tracking-widest", !isValidating && !isError && code.trim().length < 5 && "opacity-50 cursor-not-allowed")}
                  disabled={isValidating || (code.trim().length < 5)}
                  onClick={() => onCodeComplete && onCodeComplete(code)}
                >
                  JOIN GAME
                </Button>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
