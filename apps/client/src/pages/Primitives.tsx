import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"
import { Toaster } from "@/components/ui/toaster"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from "@/components/ui/dialog"

export default function Primitives() {
  const { toast } = useToast()

  return (
    <div className="p-page-desktop bg-surface-canvas min-h-screen text-on-surface flex flex-col gap-xl">
      <h1 className="font-headline-display text-headline-display text-mafia">Primitives Showcase</h1>
      
      <section className="flex flex-col gap-md">
        <h2 className="font-headline-lg text-headline-lg">Buttons</h2>
        <div className="flex gap-md items-end flex-wrap">
          <Button variant="primary">Primary Button</Button>
          <Button variant="secondary">Secondary Button</Button>
          <Button variant="danger">Danger Button</Button>
          <Button variant="primary" disabled>Primary Disabled</Button>
        </div>
      </section>

      <section className="flex flex-col gap-md">
        <h2 className="font-headline-lg text-headline-lg">Badges</h2>
        <div className="flex gap-md items-end flex-wrap">
          <Badge variant="default">Default Badge</Badge>
          <Badge variant="host">Host Badge</Badge>
        </div>
      </section>

      <section className="flex flex-col gap-md">
        <h2 className="font-headline-lg text-headline-lg">Input</h2>
        <div className="flex gap-md items-end max-w-sm">
          <Input placeholder="Enter your text here..." />
        </div>
        <div className="flex gap-md items-end max-w-sm">
          <Input placeholder="Disabled input" disabled />
        </div>
      </section>

      <section className="flex flex-col gap-md">
        <h2 className="font-headline-lg text-headline-lg">Card</h2>
        <div className="max-w-md">
          <Card>
            <CardHeader>
              <CardTitle>Card Title</CardTitle>
              <CardDescription>This is a description of the card.</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="font-body-md text-body-md">Card content goes here. The quick brown fox jumps over the lazy dog.</p>
            </CardContent>
            <CardFooter>
              <Button variant="secondary" className="w-full">Action</Button>
            </CardFooter>
          </Card>
        </div>
      </section>

      <section className="flex flex-col gap-md">
        <h2 className="font-headline-lg text-headline-lg">Toast</h2>
        <div className="flex gap-md items-end flex-wrap">
          <Button variant="secondary" onClick={() => {
            toast({
              title: "Information",
              description: "This is a default toast notification.",
            })
          }}>
            Show Default Toast
          </Button>
          <Button variant="danger" onClick={() => {
            toast({
              title: "Error",
              description: "This is a destructive toast notification.",
              variant: "destructive"
            })
          }}>
            Show Destructive Toast
          </Button>
        </div>
      </section>

      <section className="flex flex-col gap-md">
        <h2 className="font-headline-lg text-headline-lg">Dialog (Vote Confirm)</h2>
        <div className="flex gap-md items-end flex-wrap">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="danger">Vote to Eliminate</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Confirm Elimination</DialogTitle>
                <DialogDescription>
                  Are you sure you want to vote to eliminate this player? This action cannot be undone.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="secondary">Cancel</Button>
                </DialogClose>
                <DialogClose asChild>
                  <Button variant="danger">Confirm Vote</Button>
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </section>

      <Toaster />
    </div>
  )
}
