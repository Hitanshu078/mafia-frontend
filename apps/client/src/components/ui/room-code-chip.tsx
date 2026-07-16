import * as React from "react"
import { cn } from "@/lib/utils"
import { Copy } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export interface RoomCodeChipProps extends React.HTMLAttributes<HTMLDivElement> {
  code: string
}

const RoomCodeChip = React.forwardRef<HTMLDivElement, RoomCodeChipProps>(
  ({ className, code, ...props }, ref) => {
    const { toast } = useToast()
    return (
      <div
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center gap-sm bg-surface-panel text-primary-soft font-code-md text-code-md rounded-sm px-[12px] py-[10px] border border-border-interactive cursor-pointer hover:bg-surface-card transition-colors active:scale-95",
          className
        )}
        {...props}
        onClick={async (e) => {
          if (props.onClick) props.onClick(e)
          else {
            try {
              await navigator.clipboard.writeText(code)
            } catch {
              toast({ title: "Failed to copy", variant: "destructive" })
            }
          }
        }}
      >
        <span>{code}</span>
        <Copy className="w-5 h-5" />
      </div>
    )
  }
)
RoomCodeChip.displayName = "RoomCodeChip"

export { RoomCodeChip }
