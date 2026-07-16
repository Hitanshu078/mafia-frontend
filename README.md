# MAFIA

An in-room, phone-based Mafia moderator. Five to fifteen players in the same
physical room, each on their own phone. The app replaces the human narrator —
it deals roles, runs the night and day phases, collects the votes, and stages
the reveals.

This repository is the **frontend**. The game server lives elsewhere; the two
halves meet at a WebSocket contract defined in [`Sourceoftruth.md`](./Sourceoftruth.md).

> **Status:** feature-complete, builds clean, **integrated with the game
> server.** `socketClient` connects at boot, every server event is wired to
> `gameStore`, and real routes (`/`, `/create`, `/join`, `/room/:code`) drive
> the actual game end-to-end. `/dev/screens` still works if you want to preview
> a screen/state without a server. `presentationQueue` (mentioned in
> `HANDOFF.md` below) was never wired up and has been removed — the 3-second
> dawn/vote-results "hold" it was meant to add is instead enforced by the
> server itself (`DAWN_HOLD_SECONDS`/`VOTE_RESULTS_HOLD_SECONDS` in the
> engine), so phase pacing still can't be manipulated client-side. See
> [`HANDOFF.md`](./HANDOFF.md) for the original pre-integration handoff notes.

---

## Quick start

```bash
pnpm install
cd apps/client
cp .env.example .env.local     # set VITE_SOCKET_URL to your game server (see backend repo)
pnpm dev
```

| URL | What |
|---|---|
| `localhost:5173` | the real app — create/join a room, needs the server running |
| `localhost:5173/dev/screens` | every screen and state against fixtures, no backend required |

`/dev/screens` is still useful to preview a specific screen/state in isolation
(it drives pages directly through the store, bypassing the network). For an
actual game, use `/` — it now goes through real `room:create`/`room:join`
sockets against a running backend.

```bash
pnpm build    # → apps/client/dist/ (~228 KB static). /dev/* is tree-shaken out.
pnpm lint     # oxlint + eslint + design-token checker
```

## Design language

**Midnight comic-noir.** Near-black surfaces, midnight-blue panels, electric-blue
frame light, sharp borders. Crimson is reserved — Mafia, danger, kill,
destructive. Never general emphasis. No gold.

The intent, verbatim from the design system:

> Dramatic and premium, like a cinematic character-introduction frame, while
> remaining brutally clear whenever a player must act.

When drama and clarity conflict, **clarity wins** — and that isn't a guideline
here, it's enforced in code (see the presentation queue below).

## Architecture

```
socket.io ──► socketClient ──► net/bridge.ts ──► gameStore ──► React
              (zod-validates)   (wires every       (server truth)
                                  event to a
                                  store action)
```

**`socketClient`** owns the connection and `sessionToken`. Zod-parses every
inbound payload and fails loudly — malformed server events die at the boundary
rather than corrupting state three layers deep.

**`net/bridge.ts`** is the glue this handoff was missing: it registers a store
action for every server event and opens the connection once at app boot (see
`App.tsx`). It also routes `room:error` to the toast system.

The server, not the client, owns reveal pacing: `DAWN`/`VOTE_RESULTS` phases
hold for a fixed few seconds (`DAWN_HOLD_SECONDS`/`VOTE_RESULTS_HOLD_SECONDS`
in the backend's engine) before the next `game:phase` broadcast — the client
just renders whatever phase it's told. An earlier `presentationQueue` module
existed to do client-side pacing instead, but it was never wired into the app
(dead code, broken import) and has been removed; the server-side hold achieves
the same "give players a beat to read the reveal" effect without needing a
client-side timing layer that could be tampered with.

**`gameStore`** (Zustand) holds server truth verbatim and **computes no game
state**. A player editing the store cannot affect the outcome — the server said
it, or it didn't happen.

## The design system is compiled, not decorative

[`Designs/mafia_midnight_comic_noir/DESIGN.md`](./Designs/mafia_midnight_comic_noir/DESIGN.md)
is the visual source of truth. Its YAML front-matter is a real token spec, and
`scripts/build-tokens.ts` **generates** `tokens.css` and the Tailwind theme from
it. Edit DESIGN.md, run `pnpm build:tokens`, the app follows. Those generated
files are gitignored on purpose — there is one source of truth, not two.

`pnpm lint` enforces the system rather than trusting discipline:

- no hardcoded hex, no raw `rgb()` / `hsl()`
- no Tailwind default-palette classes
- **no tokens that don't exist** — the class scanner validates every
  `bg-*` / `text-*` / `border-*` against the generated palette

That last check exists because a token that doesn't exist looks completely
valid and silently renders nothing. If a check fires on something that isn't a
real violation, **fix the check — don't work around it.**

## Layout

```
apps/client/          the frontend
  src/components/ui/    shadcn primitives, restyled to tokens (behavior kept, looks discarded)
  src/components/roles/ original comic-noir role silhouettes (SVG, currentColor)
  src/components/magicui/  four effects: border-beam, number-ticker, confetti, blur-fade
  src/game/             gameStore
  src/net/              socketClient, bridge (socket↔store wiring)
  src/pages/            13 screens + flow/ (routing containers: Create/Join/Landing/GameRoute)
  src/dev/              fixtures — dev-only, tree-shaken from production
packages/types/       shared contract + zod schemas — INTERIM, see HANDOFF.md
scripts/              build-tokens.ts, check-tokens.ts
Designs/              64 annotated design boards + the design system
```

## Documents

| File | What it governs |
|---|---|
| [`HANDOFF.md`](./HANDOFF.md) | **read first** — backend integration |
| [`questions-for-backend.md`](./questions-for-backend.md) | open questions for the server team |
| [`Sourceoftruth.md`](./Sourceoftruth.md) | the contract: events, types, state machine |
| [`flow.md`](./flow.md) | screen-by-screen flow |
| [`rules.md`](./rules.md) | game rules |
| [`edgecases.md.md`](./edgecases.md.md) | edge cases |
| [`AGY-MASTER-BRIEF.md`](./AGY-MASTER-BRIEF.md) | the build brief this was written against |

## Accessibility

Radix behavior is kept intact throughout — focus traps, keyboard nav, Escape,
`aria-modal`. shadcn was chosen for that behavior and its visuals were discarded
entirely.

`<MotionConfig reducedMotion="user">` at the root covers every motion component
at once; `border-beam` and `confetti` opt out individually since they aren't
pure framer components, and the presentation queue reads the same signal to
collapse its beat durations to zero.

Every tap target is ≥44×44px, verified by live measurement rather than inference.
Mobile-first at 375px with a 320px floor.

## Credits

Role artwork is original — hand-authored SVG silhouettes, no third-party assets,
no external requests. UI primitives from [shadcn/ui](https://ui.shadcn.com) (MIT),
effects from [Magic UI](https://magicui.design) (MIT), both vendored and
restyled.
