# 🛠️ MAFIA — Technical Setup & Build Plan

> **For:** 2-person team (Person A: UI/Frontend, Person B: Backend/Infra)
**Architecture:** Monorepo with separate client and server packages
**Goal:** Both developers work in parallel from Day 1 with a shared contract (API/events)
> 

---

## 1. Is This the Right Approach? (Yes, With One Critical Rule)

Splitting UI and backend between two people is the correct move for this project — but only if you do one thing first: **define the contract before either person writes a line of code.**

The "contract" is the list of WebSocket events and their payloads. Person A builds the UI that emits and listens to these events. Person B builds the server that handles and broadcasts these events. As long as both follow the same contract, the two halves snap together.

This is how professional game studios work. The UI person builds against a mock server. The backend person tests with a minimal test client. They integrate when both are ready.

---

## 2. Recommended Tech Stack

### Frontend (Person A)

| Tool | Why |
| --- | --- |
| **Next.js 14+ (App Router)** | React framework with file-based routing, SSR for the landing page, client components for the game. Or use Vite + React if you want simpler setup — Next.js is overkill if you're not doing SEO. |
| **Tailwind CSS** | Fast styling, mobile-first utilities, dark theme support out of the box |
| **Framer Motion** | Animation library for React — role reveals, vote tallies, kill animations, transitions between phases |
| **Socket.io-client** | WebSocket client that pairs with the server-side Socket.io |
| **Zustand** | Lightweight state management — way simpler than Redux for game state |
| **react-qr-code** | QR code generation for lobby sharing |
| **Howler.js** | Audio library for SFX (gunshots, screams, music stings) |
| **Lucide React** | Clean icon set |

### Backend (Person B)

| Tool | Why |
| --- | --- |
| **Node.js + Express** | Simple HTTP server for health checks and room creation API |
| **Socket.io (server)** | Real-time bidirectional communication — handles reconnection, rooms, broadcasting natively |
| **nanoid** | Generate short, URL-safe room codes (5 chars, custom alphabet) |
| **zod** | Runtime validation for all incoming events (never trust the client) |
| **Redis (optional for MVP)** | If you want rooms to survive server restarts. For MVP, in-memory is fine. |
| **vitest** | Fast unit testing for game logic |
| **nodemon** | Auto-restart server on changes during dev |

### Shared

| Tool | Why |
| --- | --- |
| **TypeScript** | Non-negotiable. Shared types between client and server prevent 80% of integration bugs. |
| **pnpm workspaces** or **turborepo** | Monorepo management so client and server share a `types` package |

---

## 3. Helpful Open Source References

These aren't dependencies — they're repos to study for patterns and inspiration:

| Repo / Resource | What to Learn From It |
| --- | --- |
| **github.com/ASteinheworern/mafia-game** | Basic Mafia game logic in JS — role assignment, voting, night/day loop |
| **github.com/boardgameio/boardgame.io** | A framework for turn-based games with state management, phases, and moves. Overkill for your MVP but the phase/state machine pattern is gold. Study how they handle game phases. |
| **github.com/colyseus/colyseus** | Real-time multiplayer game framework for Node.js. Handles rooms, state sync, reconnection. You could actually build on this instead of raw Socket.io if you want batteries-included. Worth evaluating. |
| **github.com/trekhleb/javascript-algorithms** | Reference for shuffle algorithms (Fisher-Yates) for role assignment |
| **github.com/socketio/socket.io/tree/main/examples** | Official Socket.io examples — especially the "rooms" and "private messaging" examples |
| **github.com/tonk-gg/tonk-mafia** | Another Mafia implementation — look at their game state machine |
| **lottiefiles.com** | Free animations (JSON-based) for murder scenes, fireworks, sunrise — drop into React with `lottie-react` |
| **mixkit.co/free-sound-effects/** | Free SFX for gunshots, screams, suspense music |

### Colyseus vs Raw Socket.io — Quick Decision

|  | Socket.io (DIY) | Colyseus |
| --- | --- | --- |
| Learning curve | Lower (you know what you're building) | Higher (framework concepts to learn) |
| Room management | Build it yourself | Built-in |
| State sync | Build it yourself | Built-in (schema-based) |
| Reconnection | Build it yourself | Built-in |
| Flexibility | Total control | Constrained to their patterns |
| **Recommendation** | **Pick this if you want to learn** | **Pick this if you want to ship faster** |

For a 2-person team doing their first real-time game, **raw Socket.io is the better choice** — you'll understand every line, and debugging will be straightforward.

---

## 4. Monorepo Structure

```
mafia/
├── package.json              # Root workspace config
├── pnpm-workspace.yaml       # Workspace definition
├── turbo.json                # (optional) Turborepo config
│
├── packages/
│   └── shared/               # SHARED TYPES — both devs touch this
│       ├── package.json
│       ├── tsconfig.json
│       └── src/
│           ├── events.ts     # All WebSocket event names + payload types
│           ├── types.ts      # Room, Player, GameState, Role, Phase types
│           ├── constants.ts  # Timer defaults, player limits, role distribution
│           └── index.ts      # Re-exports
│
├── apps/
│   ├── client/               # PERSON A's domain
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── next.config.js    # or vite.config.ts
│   │   ├── public/
│   │   │   ├── sounds/       # SFX files
│   │   │   └── animations/   # Lottie JSON files
│   │   └── src/
│   │       ├── app/          # Next.js pages (or routes/)
│   │       │   ├── page.tsx              # Landing page
│   │       │   ├── create/page.tsx       # Create game flow
│   │       │   ├── join/page.tsx         # Join game flow
│   │       │   ├── room/[code]/page.tsx  # Hot Room (lobby)
│   │       │   ├── game/[code]/page.tsx  # Game (all phases)
│   │       │   └── rules/page.tsx        # How to Play
│   │       ├── components/
│   │       │   ├── landing/
│   │       │   ├── lobby/
│   │       │   ├── game/
│   │       │   │   ├── NightPhase.tsx
│   │       │   │   ├── DawnResults.tsx
│   │       │   │   ├── Discussion.tsx
│   │       │   │   ├── Voting.tsx
│   │       │   │   ├── VoteResults.tsx
│   │       │   │   ├── RoleReveal.tsx
│   │       │   │   ├── GameOver.tsx
│   │       │   │   └── SpectatorOverlay.tsx
│   │       │   └── ui/       # Reusable: buttons, timers, avatars, modals
│   │       ├── hooks/
│   │       │   ├── useSocket.ts          # Socket.io connection hook
│   │       │   ├── useGameState.ts       # Zustand store hook
│   │       │   └── useTimer.ts           # Countdown timer hook
│   │       ├── stores/
│   │       │   └── gameStore.ts          # Zustand store definition
│   │       ├── lib/
│   │       │   ├── socket.ts             # Socket.io client singleton
│   │       │   └── sounds.ts             # Howler.js sound manager
│   │       └── styles/
│   │           └── globals.css
│   │
│   └── server/               # PERSON B's domain
│       ├── package.json
│       ├── tsconfig.json
│       └── src/
│           ├── index.ts              # Entry point — Express + Socket.io setup
│           ├── socket/
│           │   ├── handlers.ts       # All event handlers
│           │   └── middleware.ts      # Auth/session middleware for sockets
│           ├── game/
│           │   ├── engine.ts         # Core game logic (phase transitions, win checks)
│           │   ├── roles.ts          # Role assignment algorithm
│           │   ├── night.ts          # Night action resolution
│           │   ├── voting.ts         # Vote tallying and tie-breaking
│           │   └── timers.ts         # Server-side timer management
│           ├── rooms/
│           │   ├── manager.ts        # Room creation, deletion, code generation
│           │   └── store.ts          # In-memory room storage (Map)
│           ├── players/
│           │   └── session.ts        # Session token management, reconnection
│           └── __tests__/
│               ├── engine.test.ts
│               ├── roles.test.ts
│               ├── night.test.ts
│               └── voting.test.ts
│
└── docs/                     # Your PRD, rules, edge cases — the docs we created
    ├── 01_MVP_PRD.md
    ├── 02_Game_Rules.md
    ├── 03_Edge_Cases.md
    └── 04_User_Flows_IA.md
```

---

## 5. Step-by-Step Build Order

### Week 0 (Day 1–2): Foundation — BOTH TOGETHER

This is the most important step. Do this together, in the same room or on a call.

**Step 1: Initialize the monorepo**

```bash
mkdir mafia && cd mafia
pnpm init
# Create pnpm-workspace.yaml pointing to packages/* and apps/*
mkdir -p packages/shared/src apps/client apps/server
```

**Step 2: Define shared types (packages/shared)**

Write these files together. This is your contract.

```tsx
// packages/shared/src/types.ts
export type Role = 'villager' | 'mafia' | 'doctor' | 'detective';
export type Phase = 'lobby' | 'countdown' | 'role_reveal' | 'night'
  | 'dawn' | 'discussion' | 'voting' | 'vote_results' | 'game_over';
export type Winner = 'city' | 'mafia';

export interface Player {
  id: string;
  name: string;
  avatarId: number;
  isAlive: boolean;
  isHost: boolean;
  isConnected: boolean;
  role?: Role;           // only sent to the player themselves (or spectators)
}

export interface RoomSettings {
  discussionTimer: number;
  voteTimer: number;
  nightTimer: number;
  roleRevealOnDeath: boolean;
  allowHostExtension: boolean;
  soundEffects: boolean;
}

export interface GameState {
  phase: Phase;
  round: number;
  players: Player[];
  timerExpiresAt: number | null;
  winner: Winner | null;
}
```

```tsx
// packages/shared/src/events.ts
// CLIENT → SERVER
export interface ClientEvents {
  'room:create': (data: { playerName: string }) => void;
  'room:join': (data: { code: string; playerName: string }) => void;
  'room:leave': () => void;
  'room:kick': (data: { targetId: string }) => void;
  'room:settings': (data: Partial<RoomSettings>) => void;
  'game:start': () => void;
  'game:cancel_start': () => void;
  'game:acknowledge_role': () => void;
  'game:night_action': (data: { targetId: string }) => void;
  'game:vote': (data: { targetId: string }) => void;
  'game:extend_timer': () => void;
  'game:play_again': () => void;
}

// SERVER → CLIENT
export interface ServerEvents {
  'room:created': (data: { code: string; player: Player }) => void;
  'room:joined': (data: { players: Player[]; settings: RoomSettings }) => void;
  'room:updated': (data: { players: Player[]; settings: RoomSettings }) => void;
  'room:error': (data: { message: string }) => void;
  'room:kicked': () => void;
  'room:host_transferred': (data: { newHostId: string }) => void;
  'game:countdown': (data: { seconds: number }) => void;
  'game:cancelled': () => void;
  'game:role': (data: { role: Role; allies?: string[] }) => void;
  'game:phase': (data: { phase: Phase; round: number; timerExpiresAt: number }) => void;
  'game:night_ack': (data: { success: boolean }) => void;
  'game:dawn': (data: { killed?: { id: string; name: string; role?: Role }; saved: boolean }) => void;
  'game:detective_result': (data: { targetId: string; isMafia: boolean }) => void;
  'game:vote_count': (data: { votesIn: number; totalVoters: number }) => void;
  'game:vote_extension': (data: { newExpiresAt: number }) => void;
  'game:vote_results': (data: { tally: Record<string, string[]>; eliminated?: { id: string; name: string; role?: Role }; tie: boolean }) => void;
  'game:over': (data: { winner: Winner; roles: Record<string, Role>; leaderboard: string[] }) => void;
  'player:reconnected': (data: { gameState: GameState }) => void;
}
```

**Step 3: Set up both apps with basic scaffolding**

```bash
# Client
cd apps/client
pnpm create next-app . --typescript --tailwind --app --src-dir
pnpm add socket.io-client zustand framer-motion react-qr-code howler lucide-react
pnpm add -D @types/howler

# Server
cd ../server
pnpm init
pnpm add express socket.io nanoid zod cors
pnpm add -D typescript @types/express @types/node nodemon vitest ts-node
```

**Step 4: Git init, push to repo, create two branches**

```bash
git init
git add .
git commit -m "chore: monorepo scaffold with shared types"
git push

# Person A branches from main
git checkout -b feat/ui

# Person B branches from main
git checkout -b feat/server
```

**Both devs merge `main` frequently. Shared types changes go through PRs to `main`.**

---

### Person A: UI Developer Roadmap

Build every screen against mock data first. Don't wait for the real server.

**Create a mock socket utility:**

```tsx
// apps/client/src/lib/mockSocket.ts
// Simulates server events so you can build every screen
// without the real backend running
```

| Week | Task | Screens |
| --- | --- | --- |
| **Week 1** | Landing page, Create flow, Join flow, Name entry | Screens 1–3 |
| **Week 1** | Hot Room with player grid, settings drawer, QR code | Screens 4–5 |
| **Week 2** | Pre-game countdown, role reveal animation sequence | Screens 6–9 |
| **Week 2** | Night phase screens (all 4 role variants) | Screens 10–13 |
| **Week 3** | Dawn results (kill, save, animations) | Screens 14–15 |
| **Week 3** | Discussion, voting, vote results with tallies | Screens 16–18 |
| **Week 4** | Game over (both outcomes), post-game, spectator overlay | Screens 19–22 |
| **Week 4** | Connect real Socket.io, replace mocks, integration test | All |

**Key principle:** Build components that take game state as props. The Zustand store receives socket events and updates state. Components just render state. This makes the mock→real transition trivial.

---

### Person B: Backend Developer Roadmap

Build the game engine with unit tests first. Don't worry about the frontend.

**Create a test client:**

```tsx
// A simple Node.js script that connects via Socket.io
// and sends events to test your handlers
```

| Week | Task | What to Test |
| --- | --- | --- |
| **Week 1** | Express + Socket.io setup, room manager (create, join, leave, kick), session tokens | Create room → get code. Join room → see players. Disconnect → reconnect. |
| **Week 1** | Room settings, host transfer logic, room expiration (15 min) | Change settings, kick host, verify transfer |
| **Week 2** | Role assignment algorithm (distribution table), game start flow | 5–15 players, verify correct role counts |
| **Week 2** | Night phase engine: Mafia voting, Doctor protection, Detective investigation, resolution order | All night action combos: kill, save, investigate, timeouts |
| **Week 3** | Day phase: timer management, voting, tally, tie-breaking, elimination | Ties, abstentions, single votes, extensions |
| **Week 3** | Win condition checker, game over, play again, full game loop | Simulate full 5-player and 10-player games via test scripts |
| **Week 4** | Reconnection handling, edge cases from the Edge Cases doc | Disconnect during each phase, multi-tab, stale sessions |

---

### Integration Week (Week 5)

Both devs work together:

1. Person A replaces mock socket with real Socket.io connection
2. Test the full flow on two phones + one laptop
3. Fix timing issues (client-server timer drift)
4. Test with 5, 8, 10, 15 players (grab friends or use multiple browser tabs)
5. Polish animations, fix mobile viewport quirks
6. Deploy to staging

---

## 6. Deployment Setup

| Service | What | Cost |
| --- | --- | --- |
| **Vercel** | Frontend hosting (Next.js native) | Free tier |
| **Railway** or **Render** | Backend hosting (Node.js + WebSocket) | Free tier / ~$5/mo |
| **Cloudflare** | Domain + DNS | Free |

**Important:** Vercel serverless functions do NOT support WebSockets. Your backend must be a persistent Node.js process on Railway/Render/Fly.io. The frontend connects to it via the WebSocket URL.

```
mafia.yourdomain.com → Vercel (frontend)
api.mafia.yourdomain.com → Railway (backend + WebSocket)
```

---

## 7. Environment Variables

```
# Client (.env.local)
NEXT_PUBLIC_SOCKET_URL=http://localhost:3001     # dev
NEXT_PUBLIC_SOCKET_URL=wss://api.mafia.xyz       # prod

# Server (.env)
PORT=3001
CORS_ORIGIN=http://localhost:3000                # dev
CORS_ORIGIN=https://mafia.xyz                    # prod
NODE_ENV=development
```

---

## 8. Day 1 Checklist

- [ ]  Create GitHub repo
- [ ]  Initialize monorepo (pnpm workspaces)
- [ ]  Write `packages/shared` types and events together
- [ ]  Scaffold Next.js app with Tailwind
- [ ]  Scaffold Express + Socket.io server
- [ ]  Verify both apps start (`pnpm dev` in each)
- [ ]  Verify client can connect to server via Socket.io (just a ping/pong)
- [ ]  Commit and push
- [ ]  Person A branches to `feat/ui`, Person B branches to `feat/server`
- [ ]  Go build