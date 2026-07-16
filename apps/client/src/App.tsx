import { BrowserRouter, Routes, Route } from "react-router-dom"
import { lazy, Suspense } from "react"
import { Toaster } from "@/components/ui/toaster"
import { initSocketBridge } from "@/net/bridge"
import LandingRoute from "@/pages/flow/LandingRoute"
import CreateFlow from "@/pages/flow/CreateFlow"
import JoinFlow from "@/pages/flow/JoinFlow"
import GameRoute from "@/pages/flow/GameRoute"

const DevScreens = import.meta.env.DEV ? lazy(() => import('./pages/dev/DevScreens')) : null;
const Primitives = import.meta.env.DEV ? lazy(() => import('./pages/Primitives')) : null;

// Runs once at module load — connects the socket and wires every server
// event to a gameStore action (see net/bridge.ts).
initSocketBridge();

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<div className="p-xl">Loading...</div>}>
        <Routes>
          <Route path="/" element={<LandingRoute />} />
          <Route path="/create" element={<CreateFlow />} />
          <Route path="/join" element={<JoinFlow />} />
          <Route path="/join/:code" element={<JoinFlow />} />
          <Route path="/room/:code" element={<GameRoute />} />
          {import.meta.env.DEV && Primitives && DevScreens && (
            <>
              <Route path="/dev/primitives" element={<Primitives />} />
              <Route path="/dev/screens" element={<DevScreens />} />
            </>
          )}
        </Routes>
      </Suspense>
      <Toaster />
    </BrowserRouter>
  )
}

export default App
