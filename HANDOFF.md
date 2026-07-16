# MAFIA — Frontend Handoff

> **Update:** this integration has since happened — see the Status note at the
> top of `README.md`. The rest of this document is kept as-written for
> historical context on what the gap looked like and what was expected of
> whoever closed it; `presentationQueue`, mentioned below, was removed (never
> wired up, dead code) rather than integrated — see `README.md` for why that's
> fine.

The frontend is complete and builds clean. It has **never connected to a real
server** — every screen you'll see runs on fixtures. That's the gap this
handoff closes.

---

## Run it in 30 seconds

```bash
pnpm install
cd apps/client
cp .env.example .env.local        # then set VITE_SOCKET_URL to your server
pnpm dev
```

- **http://localhost:5173** — the real app (needs your server)
- **http://localhost:5173/dev/screens** — every screen and state, **no backend
  needed**. Start here. It's the fastest way to see what the client expects.

> If `VITE_SOCKET_URL` is unset the app throws on startup — blank page, clear
> console error. Deliberate: a silently disconnected game is worse than one
> that refuses to boot.

## Build

```bash
pnpm build     # → apps/client/dist/  (~228 KB, static)
pnpm lint      # oxlint + eslint + design-token checker
```

`dist/` is plain static files. Any host serves it. `/dev/*` routes are
tree-shaken out of production builds — verified.

---

## ⚠️ Read this first: `packages/types` is INTERIM

`packages/types/src/index.ts` was authored **from `Sourceoftruth.md`** because
your canonical package wasn't available. It mirrors the spec exactly.

**If you have your own types package: delete ours and import yours. Do not let
the two coexist.** Two competing contracts is the worst possible outcome here —
drift would be silent and would only surface mid-game.

The client zod-parses **every** inbound payload against these schemas and
**fails loudly** on mismatch. That's intentional — but it means any drift
between your server and this file surfaces as a hard error, not a subtle bug.
Reconcile it first.

The header comment in that file reads: *"Mirrors Sourceoftruth.md exactly. Never
add a field the server does not send."* Please keep that true.

---

## What the client expects from you

All 33 events from `Sourceoftruth.md` are wired. The ones most likely to bite:

| Concern | What the client does | Where |
|---|---|---|
| **Timers** | Reads absolute `timerExpiresAt` (UTC ms), ticks locally at 100ms. **Never** expects `secondsRemaining`. | `gameStore.ts` |
| **Identity** | Persists `myPlayerId` + `sessionToken` to `localStorage` from `room:created` / `room:joined`. On `player:rejoin` it restores from localStorage — **it does not expect you to send `myPlayerId` back**. | `gameStore.ts` |
| **Authority** | Computes **no** game state. Never derives who won, who died, or whether a vote passed. Server says it or it didn't happen. | by design |
| **Dawn pacing** | `game:dawn` and `game:vote_results` are held ~3s client-side for the reveal animation, then applied. If `game:phase` arrives mid-hold, the client applies the pending state instantly and skips the animation. **You don't need to delay anything.** | `presentationQueue.ts` |
| **Reconnect** | 30s grace per spec. Sends `player:rejoin { sessionToken }`. | `socketClient.ts` |

### Open questions for you

`questions-for-backend.md` has six. The two that matter most:

1. **Server URL + handshake** (CORS origin, namespace, auth header).
2. **After `game:dawn`, how long until `game:phase: discussion`?** Not asking
   you to change it — just tell us what it does today so the reveal staging
   doesn't fight you.

An **event log from one real full game** (5+ players, a kill, a save, a vote)
would be worth more than any doc. It shows what the server actually emits vs.
what the spec says.

---

## Known gaps (not bugs)

- **Nothing has been integration-tested.** Zero live events, ever.
- **Cross-device rejoin** isn't possible: `myPlayerId` lives in `localStorage`,
  so rejoining from a different device would need a contract change. Your call
  whether that matters for MVP.
- **"New Game with a twist"** is deliberately absent — v2.0 per `MVPv1.0.md:27`.

## Design constraints (please don't undo these)

`Designs/mafia_midnight_comic_noir/DESIGN.md` is the visual source of truth, and
it's **compiled**, not decorative — `scripts/build-tokens.ts` generates
`tokens.css` + the Tailwind theme from its front-matter. Edit DESIGN.md, re-run
`pnpm build:tokens`, and the app follows.

`pnpm lint` enforces it: no hardcoded hex, no raw `rgb()`/`hsl()`, no Tailwind
default-palette classes, no tokens that don't exist. If a check fires on
something that isn't a real violation, **fix the check — don't work around it.**
