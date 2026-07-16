import * as React from "react"
import { cn } from "@/lib/utils"
import { Header } from "@/components/ui/header"
import { Settings } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export interface NameEntryProps {
  state?: 'default' | 'error'
  name?: string
  errorMsg?: string
  suggestion?: string
  onNameComplete?: (name: string) => void
}

const NAME_PATTERN = /^[A-Za-z0-9 ]*$/

export function NameEntry({
  state = 'default',
  name = '',
  errorMsg = 'Codename exists. Use:',
  suggestion = 'GHOST_PRO_X',
  onNameComplete
}: NameEntryProps) {
  const isError = state === 'error'
  const [value, setValue] = React.useState(name)

  React.useEffect(() => {
    setValue(name)
  }, [name])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.value.slice(0, 12)
    if (NAME_PATTERN.test(next)) setValue(next)
  }

  const canSubmit = value.trim().length > 0

  return (
    <div className="relative w-full h-full bg-surface-deep text-on-surface overflow-hidden flex flex-col">
      {/* TopAppBar */}
      <Header 
        className="sticky top-0"
        left={<span className="font-code-md text-code-md text-on-surface-faint">JOIN GAME</span>}
        right={<button className="text-on-surface-secondary min-w-tap-target min-h-tap-target p-sm rounded flex items-center justify-center hover:bg-surface-card-elevated transition-colors"><Settings className="w-6 h-6" /></button>}
      />

      {/* Main Content Canvas */}
      <main className="relative z-10 flex-1 flex flex-col justify-end px-page-mobile pt-3xl pb-lg md:max-w-md md:mx-auto md:w-full mt-xl">
        <div className="mb-auto mt-xl flex flex-col gap-md">
          <h1 className="font-headline-hero text-headline-hero text-on-surface uppercase leading-tight drop-shadow-md">
            What should<br/>we call you?
          </h1>
          <p className="font-body-lg text-body-lg text-on-surface-secondary">
            Initialize your operative codename for the current dossier. Maximum 12 characters.
          </p>
        </div>

        <div className="w-full flex flex-col gap-sm mb-xl">
          <div className="relative w-full">
            <Input
              value={value}
              onChange={handleChange}
              autoFocus
              className={cn("w-full h-[72px] font-code-lg text-code-lg uppercase tracking-widest pr-16", isError && "border-mafia-crimson focus-visible:border-mafia-crimson")}
              placeholder="CODENAME"
              maxLength={12}
            />
            <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center justify-center font-code-md text-code-md text-primary-soft opacity-70">
              {value.length}/12
            </div>
          </div>

          {isError && (
            <div className="flex items-center gap-sm mt-xs px-xs">
              <span className="text-warning">!</span>
              <span className="font-label-md text-label-md text-on-surface-secondary">{errorMsg}</span>
              {suggestion && (
                <button
                  type="button"
                  onClick={() => setValue(suggestion.slice(0, 12))}
                  className="h-tap-target px-md bg-surface-card-elevated border border-border-subtle rounded-full font-code-md text-code-md text-primary-soft hover:border-border-interactive transition-all uppercase"
                >
                  {suggestion}
                </button>
              )}
            </div>
          )}
        </div>

        <div className="w-full pb-safe">
          <Button
            variant="primary"
            className="w-full h-16 text-headline-sm"
            disabled={!canSubmit}
            onClick={() => canSubmit && onNameComplete && onNameComplete(value.trim())}
          >
            Enter Lobby →
          </Button>
        </div>
      </main>
    </div>
  )
}
