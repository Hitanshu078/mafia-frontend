import { motion, useReducedMotion } from "motion/react"
import { cn } from "@/lib/utils"

export interface PulseRingProps {
  /** CSS color value the ring breathes in. */
  color?: string
  className?: string
}

/**
 * A soft "breathing" glow ring used to mark the currently selected/locked-in
 * target across voting and every night-action role. Replaces the earlier
 * orbiting BorderBeam treatment, which read as visually busy for a state
 * that's simply "this is my current selection."
 */
export function PulseRing({ color = "var(--color-primary)", className }: PulseRingProps) {
  const reducedMotion = useReducedMotion()

  return (
    <motion.div
      aria-hidden
      className={cn("pointer-events-none absolute inset-0 rounded-[inherit] border-2", className)}
      style={{ borderColor: color }}
      animate={
        reducedMotion
          ? { opacity: 0.85 }
          : {
              opacity: [0.55, 1, 0.55],
              boxShadow: [
                `0 0 0px color-mix(in srgb, ${color} 0%, transparent)`,
                `0 0 16px color-mix(in srgb, ${color} 65%, transparent)`,
                `0 0 0px color-mix(in srgb, ${color} 0%, transparent)`,
              ],
            }
      }
      transition={
        reducedMotion
          ? undefined
          : { duration: 2.2, repeat: Infinity, ease: "easeInOut" }
      }
    />
  )
}
