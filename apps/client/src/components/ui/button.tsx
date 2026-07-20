import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"
import { playSound } from "@/lib/sounds"

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-border-interactive disabled:pointer-events-none",
  {
    variants: {
      variant: {
        primary:
          "bg-primary text-on-primary font-label-lg text-label-lg rounded-sm py-[12px] px-[18px] min-h-tap-target border border-border-interactive shadow-blue-glow hover:bg-primary-soft hover:border-primary-soft",
        secondary:
          "bg-surface-card text-on-surface font-label-md text-label-md rounded-sm py-[12px] px-md min-h-tap-target border border-border-strong",
        danger:
          "bg-surface-card text-error font-label-md text-label-md rounded-sm py-[12px] px-md min-h-tap-target border border-mafia",
      },
    },
    defaultVariants: {
      variant: "primary",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, asChild = false, onClick, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, className }))}
        ref={ref}
        onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
          playSound('buttonClick')
          onClick?.(e)
        }}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
