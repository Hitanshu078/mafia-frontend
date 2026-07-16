import * as React from "react"
import { cn } from "@/lib/utils"
import { Wordmark } from "./wordmark"

type BaseHeaderProps = Omit<React.HTMLAttributes<HTMLElement>, "title" | "left" | "right" | "center"> & {
  right?: React.ReactNode
  transparent?: boolean
}

export type HeaderProps = BaseHeaderProps & (
  | { title?: string; left?: never; center?: never }
  | { title?: never; left?: React.ReactNode; center?: React.ReactNode }
)

export function Header({ left, right, center, title, transparent = false, className, ...props }: HeaderProps) {
  // Left/right size to their own content first (auto, at least a 44px tap
  // target); the middle column gets whatever space is left over and centers
  // its content within *that* — never on top of left/right. A plain
  // `1fr auto 1fr` looked equivalent but isn't: two `1fr` tracks only grow
  // by equal *increments* above their own content-minimums, so a wide text
  // label on one side doesn't force the other side to match it, and the
  // middle column ends up positioned right where the wide side's text still
  // is — hence the visual overlap this replaced.
  return (
    <header
      className={cn(
        "relative grid grid-cols-[minmax(44px,auto)_1fr_minmax(44px,auto)] items-center px-page-mobile h-16 w-full z-50",
        transparent ? "bg-transparent" : "bg-surface border-b border-border-strong",
        className
      )}
      {...props}
    >
      <div className="flex items-center justify-self-start min-h-[44px]">
        {left}
      </div>
      <div className="flex items-center justify-center min-w-0 px-xs overflow-hidden">
        {title ? <Wordmark size="lg" className="text-center">{title}</Wordmark> : center}
      </div>
      <div className="flex items-center justify-self-end min-h-[44px]">
        {right}
      </div>
    </header>
  )
}
