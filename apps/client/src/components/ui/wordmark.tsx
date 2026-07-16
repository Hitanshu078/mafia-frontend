import * as React from "react"
import { cn } from "@/lib/utils"

export interface WordmarkProps extends React.HTMLAttributes<HTMLHeadingElement> {
  size?: 'display' | 'lg'
}

export function Wordmark({ className, size = 'display', children = 'MAFIA', ...props }: WordmarkProps) {
  return (
    <h1
      className={cn(
        "text-on-surface uppercase tracking-widest font-black",
        size === 'display' 
          ? "font-headline-display text-headline-display" 
          : "font-headline-lg text-headline-md sm:text-headline-lg tracking-tighter truncate",
        className
      )}
      {...props}
    >
      {children}
    </h1>
  )
}
