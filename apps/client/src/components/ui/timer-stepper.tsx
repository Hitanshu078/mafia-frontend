import { Minus, Plus } from "lucide-react"
import { cn } from "@/lib/utils"

export interface TimerStepperProps {
  label: string
  value: number
  min: number
  max: number
  step: number
  onChange: (value: number) => void
  className?: string
}

function formatSeconds(totalSeconds: number): string {
  if (totalSeconds < 60) return `${totalSeconds}s`
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return seconds === 0 ? `${minutes}m` : `${minutes}m ${seconds}s`
}

export function TimerStepper({ label, value, min, max, step, onChange, className }: TimerStepperProps) {
  const atMin = value <= min
  const atMax = value >= max

  return (
    <div className={cn("flex justify-between items-center py-xs border-b border-border-strong", className)}>
      <span>{label}</span>
      <div className="flex items-center gap-sm">
        <button
          type="button"
          aria-label={`Decrease ${label} by ${step} seconds`}
          disabled={atMin}
          onClick={() => onChange(Math.max(min, value - step))}
          className={cn(
            "w-8 h-8 rounded-full border flex items-center justify-center transition-all duration-150",
            atMin
              ? "border-border-disabled text-on-surface-faint opacity-40 cursor-not-allowed"
              : "border-border-interactive text-primary hover:bg-primary hover:text-on-primary hover:scale-105 active:scale-95"
          )}
        >
          <Minus className="w-4 h-4" />
        </button>

        <span className="font-code-md text-code-md text-primary-soft min-w-[64px] text-center tabular-nums">
          {formatSeconds(value)}
        </span>

        <button
          type="button"
          aria-label={`Increase ${label} by ${step} seconds`}
          disabled={atMax}
          onClick={() => onChange(Math.min(max, value + step))}
          className={cn(
            "w-8 h-8 rounded-full border flex items-center justify-center transition-all duration-150",
            atMax
              ? "border-border-disabled text-on-surface-faint opacity-40 cursor-not-allowed"
              : "border-border-interactive text-primary hover:bg-primary hover:text-on-primary hover:scale-105 active:scale-95"
          )}
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
