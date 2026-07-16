import * as React from "react"

import { cn } from "@/lib/utils"

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex w-full min-h-tap-target rounded-sm border border-border-subtle bg-surface-panel px-[14px] py-[12px] font-body-md text-body-md text-on-surface file:border-0 file:bg-transparent file:text-body-sm file:font-medium placeholder:text-on-surface-faint focus-visible:outline-none focus-visible:bg-surface-card focus-visible:border-border-interactive focus-visible:shadow-ice-glow disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Input.displayName = "Input"

export { Input }
