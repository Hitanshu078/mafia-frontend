# MAFIA — Frontend Build Brief (Master)

**Audience:** the coding agent building this frontend.
**Status of this file:** authoritative. If anything you are told elsewhere
conflicts with this file, this file wins — except where it defers to
`DESIGN.md` or the shared types package, which outrank even this document.

Read this entire file before writing a single line of code.

---

## 0. THE THREE LAWS

Everything below is detail. These three are the spine. When in doubt, re-read them.

> **LAW 1 — There are exactly two sources of truth.**
> `Designs/mafia_midnight_comic_noir/DESIGN.md` defines every visual value.
> The shared types package defines every constant, type, and event payload.
> **If a mockup HTML file disagrees with either, the mockup is WRONG.**
> Flag it in your output. Do not copy it. Do not silently "fix" it either — say so.

> **LAW 2 — The mockups are pictures, not code.**
> `Designs/*/code.html` are throwaway AI mockups. They contain 4,417 hardcoded
> hex values, 14 CSS variables, a Tailwind CDN `<script>` tag, and remote image
> URLs that will rot. They are reference for **layout and composition only**.
> Never copy their markup. Never copy their values. Never `npm install` anything
> because a mockup used it.

> **LAW 3 — Clarity beats drama. Always. No exceptions.**
> This is a game where players have as little as 10 seconds to act. Every
> cinematic choice is allowed *only* where it costs nobody an action. When
> drama and clarity conflict, clarity wins — and in this codebase that rule is
> enforced by code (see §5), not by memory.

---

## 1. WHAT THIS PRODUCT IS

An in-room, phone-based Mafia moderator app. 5–15 players in the same physical
room, each on their own phone. The app replaces the human narrator: it assigns
roles, runs night/day phases, collects votes, and reveals outcomes.

The feeling target, verbatim from DESIGN.md:

> "Dramatic and premium, like a cinematic character-introduction frame, while
> remaining brutally clear whenever a player must act. It should not look like
> default dark SaaS, cyberpunk neon, rounded chat UI, or a superhero clone."

**Design language:** midnight comic-noir. Near-black surfaces, midnight-blue
panels, electric-blue frame light, sharp borders. Crimson is reserved — Mafia,
danger, kill, destructive only. Never for general emphasis. Gold is banned.

---

## 2. STACK — DECIDED, NOT OPEN FOR DEBATE

| Layer | Choice | Note |
|---|---|---|
| Framework | **Vite + React + TypeScript** | Not Next.js. No SEO need; the app is a client-side realtime game. `layout.md` explicitly allows this. |
| Styling | **Tailwind CSS** | Theme generated from DESIGN.md. See §4. |
| Animation | **`motion/react`** (Framer Motion v12+) | Same package magicui uses. One dep, not two. |
| Realtime | **socket.io-client** | Contract in `Sourceoftruth.md`. |
| State | **Zustand** | One store. Server truth only. |
| Validation | **zod** | Parse every inbound socket payload. |
| Primitives | **shadcn/ui** | MIT. Copy-in, fully restyled. Behavior only. |
| Effects | **magicui** | MIT. Exactly 4 components. See §7. |
| QR | **react-qr-code** | |
| Audio | **howler** | Gated behind the existing `soundEffects` setting. No new sound settings. |
| Icons | **lucide-react** | |
| Tests | **vitest** | |

### Explicitly REJECTED — do not install, do not reference

- **`coss` / Origin UI** — AGPLv3 by default. Network-copyleft: using it in a
  served app can obligate us to publish our entire source. There is an MIT
  carve-out (`apps/origin/`, `apps/ui/`) but the value does not justify
  policing a license boundary forever. **Do not use any part of it.**
- **`bolt.diy`** — an AI app-builder (Remix + WebContainers). Not a UI library.
  Nothing to harvest. It is in `repos/` by mistake.

---

## 3. BUILD ORDER — STRICTLY SEQUENTIAL

Each phase depends on the one before it. **Do not reorder. Do not parallelize.**
The ordering exists because errors in early phases propagate invisibly into
everything after them.

```
Phase 0  Cleanup           (human does the art; you do the dedupe)
Phase 1  Token layer       ← highest leverage. everything inherits this.
Phase 2  shadcn primitives
Phase 3  Presentation queue + socket layer + store
Phase 4  Screens (dependency order)
Phase 5  magicui effects   ← last, on purpose
```

**Stop after each phase and report.** Do not chain phases without review.

---

## PHASE 0 — CLEANUP

**Human-owned (do not attempt):** replacing the four role illustrations. The
current Mafia role art in `Designs/role_reveal_crimson_intrusion/` is a
recognizable Batman likeness. DESIGN.md forbids identifiable IP. This is a
legal blocker and a taste decision. A human handles it.

**Your task:**

1. Three near-duplicate design systems exist:
   - `Designs/mafia_midnight_comic_noir/DESIGN.md` ← **CANONICAL. Use this one.**
   - `Designs/mafia_midnight_comic_noir_1/DESIGN.md`
   - `Designs/mafia_midnight_comic_noir_2/DESIGN.md` (marked "Imported")

   Diff all three. **Report the differences. Do not delete anything yet** —
   a human confirms which survives. If they are byte-identical apart from the
   `name:` field, say so plainly.

2. Scaffold: Vite + React + TS, pnpm workspace, `packages/types` linked.

**Deliverable:** a diff report and a running empty app. Nothing else.

---

## PHASE 1 — THE TOKEN LAYER

> This is the most important phase in the project. Read it twice.

The YAML front-matter of the canonical DESIGN.md is a complete, machine-readable
token spec: `colors`, `typography`, `rounded`, `spacing`, `shadows`, `motion`,
`components`. Nobody has ever compiled it. That is why the mockups drifted.

### Provenance note — read before you flag a discrepancy

The colors block was **cleaned on 2026-07-16, deliberately.** It previously held
69 colors; it now holds **29**. Forty auto-injected Material Design 3 tokens
(`surface-container-*`, `*-fixed`, `*-fixed-dim`, `inverse-*`, `outline*`,
`background`, `on-background`, `surface-variant`, `surface-dim`,
`surface-bright`, the `*-container` family) were removed.

They were removed because they were **not authored** — an export tool injected
them — and because `background: '#0e1419'` (a grey) directly contradicted the
prose's stated page background `surface: '#02040A'` (blue-black). An agent
reaching for `--color-background` would have silently rendered grey and bled the
noir identity out one screen at a time. Zero components referenced any of them;
the removal is verified non-breaking.

**This is settled. Do not re-add them. Do not "restore" them. Do not report
their absence as a defect.** Pre-strip original preserved at
`.design-backups/DESIGN.md.pre-m3-strip.bak` — **never parse that file.**

### About the 6 remaining duplicate values — intentional, keep them

Six colors share a value with another (`on-primary` == `surface`,
`border-interactive` == `primary`, `border-locked` == `primary-soft`,
`on-surface` == `neutral`, `on-surface-secondary` == `secondary`).

**These are semantic aliases and they are correct design.** `on-primary` and
`surface` are the same black *today*; they mean different things and may diverge.
Emit each as its own CSS var. **Do not deduplicate them. Do not collapse them
into one var. Do not make one `var()` reference the other.**

### Task

Write `scripts/build-tokens.ts` that **parses** the DESIGN.md front-matter and
**generates**:

1. `src/styles/tokens.css` — CSS custom properties:
   - `--color-*` (e.g. `--color-primary: #00B8FF`)
   - `--space-*`, `--radius-*`, `--shadow-*`
   - `--motion-*` (e.g. `--motion-hold-long: 3000ms`)
   - `--font-*`, `--text-*`
2. `tailwind.config.ts` — theme extension referencing those vars, never literals.

### Hard rules

- **Generate. Never hand-copy.** If a human edits DESIGN.md and re-runs the
  script, the CSS must change. If your output can drift from DESIGN.md, you
  built it wrong.
- Preserve the **exact** token names from the YAML. `surface-card` stays
  `surface-card`. Do not rename, prettify, or "improve" the naming.
- **Invent nothing.** If a value isn't in DESIGN.md, it doesn't exist. Do not
  add a gold accent. Do not add a color "for completeness."
- Motion durations MUST be emitted as CSS vars and MUST be importable from TS —
  the presentation queue (§5) reads the same values. One source, two consumers.
- Wire `src/styles/tokens.css` into the app root.
- Add `pnpm build:tokens` to `package.json` and run it in `predev`/`prebuild`.

### Why this matters

After this phase, **a hardcoded color is a bug**, mechanically. The design
system stops being a document people are supposed to remember and becomes the
only available way to write a value. This phase converts 4,417 loose hex codes
into ~60 semantic tokens.

**Deliverable:** the script, both generated files, and a one-line report of how
many tokens were emitted per category.

---

## PHASE 2 — PRIMITIVES (shadcn, fully restyled)

Init shadcn/ui. Add **only** these six:

`Button` · `Dialog` · `Input` · `Card` · `Toast` · `Badge`

Do not add the other fifty. You will not need them.

### Restyle rules

- Every visual value comes from `tokens.css`. **Zero hardcoded colors, radii,
  spacing, or shadows.** If a value is not a token, it is a bug.
- **Keep 100% of Radix behavior and ARIA.** You are changing appearance only.
  Do not touch focus traps, keyboard nav, or roles. That behavior is the entire
  reason we chose shadcn — we did not choose it for its looks, and we are
  discarding its looks completely.
- Map Button variants to DESIGN.md's component spec exactly:
  - `primary` → `components.button-primary` (electric blue fill, black text, blue-glow)
  - `secondary` → `components.button-secondary` (dark fill, blue border)
  - `danger` → `components.button-danger` (crimson border + text) — **destructive actions only**
- Minimum tap target **44×44px** on every interactive element. Non-negotiable.
- Read DESIGN.md §"Do's and Don'ts" and §"Components" and follow them literally.

### Dialog gets extra care

Dialog is the vote-confirm modal. It is the one component where a mis-tap costs
a player the game. Per DESIGN.md: *"Confirmation modals must never be
ambiguous."* Confirm and Cancel must be visually distinct, well separated, and
impossible to hit accidentally. Destructive confirm is crimson; Cancel is
neutral and must never be styled as the primary action.

**Deliverable:** six components + a `/dev/primitives` route rendering every
variant and state for visual review.

---

## PHASE 3 — THE ENGINE (queue + socket + store)

Build in this sub-order: types → socket → store → queue.

### 3a. Socket layer — `src/net/socketClient.ts`

- Owns the connection, `sessionToken`, reconnect.
- **Zod-parse every inbound payload** against the shared types package.
  A malformed server event must fail loudly at this boundary, not corrupt
  state three layers deep.
- Knows nothing about phases, UI, or animation.

**The full event contract** (from `Sourceoftruth.md` — import types, don't retype):

*Client → Server:* `room:create` `room:join` `room:check` `room:leave`
`room:settings` `room:kick` `game:start` `game:cancel_start`
`game:acknowledge_role` `game:night_action` `game:night_ack` `game:vote`
`game:extend_timer` `game:play_again` `player:rejoin`

*Server → Client:* `room:created` `room:joined` `room:updated` `room:error`
`room:expired` `room:kicked` `room:host_transferred` `game:countdown`
`game:cancelled` `game:role` `game:phase` `game:dawn` `game:detective_result`
`game:vote_count` `game:vote_extension` `game:vote_results` `game:over`
`player:reconnected`

### 3b. Store — `src/game/gameStore.ts` (Zustand)

- Holds the server's truth **verbatim**.
- **Computes no game state.** Per `Sourceoftruth.md:622`: a malicious player
  editing the store must not be able to affect the outcome. Never derive who
  won, who died, or whether a vote passed. The server said it or it didn't happen.
- One `apply<EventName>` action per server event — this naming is mandated by
  `Sourceoftruth.md:73`. `game:dawn` → `applyDawnResult`. Follow it.
- Local timer ticks at **100ms**, computed from absolute `timerExpiresAt`
  (UTC ms). Per `Sourceoftruth.md:43`, the server **never** sends
  "secondsRemaining" — if you find yourself wanting that field, you've
  misunderstood the design.

### 3c. Presentation queue — `src/game/presentationQueue.ts`

> The one novel piece in this codebase. Plain TypeScript. **No React imports.**

**The problem it solves:** `DAWN` and `VOTE_RESULTS` have no timer in the server's
state machine — they're instant resolve steps. But DESIGN.md requires a 3-second
dramatic hold on both. So the server may emit `game:dawn` and
`game:phase: discussion` back-to-back while the client is mid-animation.

**The resolution:** the server owns *truth*; the client owns *presentation pacing*.
Absolute UTC timers keep this safe — a player who spends 3s watching the murder
reveal simply joins discussion with 147s left instead of 150. The clock never
lies. They just watched the movie.

**Behavior — implement exactly:**

> ### ⚠️ "FLUSH" NEVER MEANS "DISCARD" — read this before implementing
>
> An earlier version of this brief said "flush and apply immediately," which was
> read as *discard the queue*. That shipped a game-breaking bug: `game:phase:
> voting` arriving mid-dawn threw away the `DawnResult`, so the client never
> learned who died and rendered a corpse as a votable candidate.
>
> **The rule is: cancel the ANIMATION, never the TRUTH.**
> Draining the queue means applying each pending beat's state *instantly and
> un-animated*, in order. It never means dropping it. State from the server is
> always applied exactly once. The only thing an interruption removes is time.

| Event class | Events | Behavior |
|---|---|---|
| **Cinematic** | `game:dawn`, `game:vote_results`, `game:over` | Enqueue. Play for the DESIGN.md motion duration (`hold-long`, 3000ms). Then apply to store. |
| **Immediate** | `game:countdown` | **Apply at once — no hold.** It is server-driven and owns its own `expiresAt`. Holding it 3s turns a 10-second countdown into a 7-second one. |
| **Actionable** | `game:phase` where phase ∈ `night` \| `voting` \| `role_reveal` | **DRAIN the queue — apply every pending beat's state immediately, un-animated, in order — THEN apply this event.** Nothing is discarded. Cancel any playing beat mid-frame, but still apply its state. |
| **Catch-up** | `player:reconnected` | **DISCARD pending beats, then apply.** This is the ONLY case where dropping is correct, because the payload carries a full `gameState` that supersedes anything queued. Never animate for someone catching up. |

- Beat durations come from the generated motion tokens (`hold-long: 3000ms`).
  **Import them. Never hardcode a duration.**
- When `prefers-reduced-motion` is set, **all beat durations collapse to 0**.
- Queue order is preserved for consecutive cinematic events.

**This table IS Law 3, expressed as a scheduling policy.** The "actionable
flushes cinematic" row is the entire clarity-wins-ties rule, enforced in code so
no future developer has to remember it.

### Tests — write these FIRST, before the implementation

Minimum coverage:
1. A `voting` phase arriving mid-dawn-animation **cancels it** and applies immediately.
2. `player:reconnected` **never animates**, regardless of queue contents.
3. Two back-to-back cinematic events **preserve order**.
4. `prefers-reduced-motion` **zeroes every duration**.
5. A cinematic beat applies to the store **after** its duration, not before.

Because the queue has no React in it, all of this is testable without mounting
a component or opening a browser. That is deliberate — keep it that way.

**Deliverable:** engine + passing test suite. Report the test output verbatim.

---

## PHASE 4 — SCREENS

### Order (dependency-driven, not chronological)

Build **Hot Room first** among the real screens — its player-grid layout is
reused by Night, Voting, and Spectator. Get it right once.

```
1. Landing            2. Name / Code Entry     3. HOT ROOM  ← grid lives here
4. Countdown          5. Role Reveal           6. Night (4 role variants)
7. Dawn               8. Discussion            9. Voting
10. Vote Results     11. Game Over            12. Spectator
13. Overlays (settings, rules, QR, kick, toasts)
```

### Per-screen rules

- Reference `Designs/<folder>/screen.png` for layout/composition.
  Reference `code.html` for **structure only** — remember Law 2.
- **Render every state on the annotated board, not just the default.** The
  boards deliberately include returning-session, connection-failure, and
  reduced-motion states. Those states are the reason this design is good. Do
  not ship only the happy path.
- Mobile-first: **375px baseline, must survive 320px.**
- Test every player name at **12 characters** (`NAME_MAX_LENGTH`). Names
  truncate to one line.
- Import every constant from the types package. Never hardcode.
- Timers: mono font, top-center, **stable position across all phases**.
- Primary CTAs sticky-bottom on mobile, respecting safe-area insets.

### Known mockup defects — DO NOT REPRODUCE

These are confirmed drifts between the mockups and the spec. The spec wins.

| Where | Mockup shows | Truth | Source |
|---|---|---|---|
| Hot Room | Room code `XK9Z` (4 chars) | **5 chars** | `ROOM_CODE_LENGTH = 5` |
| Hot Room | — | Alphabet excludes I, L, O, 0, 1 | `ROOM_CODE_ALPHABET` (31 chars) |
| Day Voting | Timer `01:45` | **10–30s only** | `VOTE_TIMER_OPTIONS = [10,15,20,30]` |
| Day Voting | counter not visible | Live `"X/Y votes cast"` **required** | `flow.md:179` |

If you find further drift, **stop and report it.** Do not resolve it yourself.

### Role identity (private screens only)

| Role | Identity | Treatment |
|---|---|---|
| Mafia | The Mark | Crimson trace border, corner notch, mafia-glow |
| Doctor | The Shield | Cyan clinical rim; green **only** on confirmation |
| Detective | The Beam | Blue scan; centers target, dims rest; reveals MAFIA (crimson) / INNOCENT (ice) |
| Villager | The Witness | Desaturated blue-grey. **No target grid, no fake action, no bright CTA.** |

> **CRITICAL — role leak.** During public phases (discussion, voting) all living
> players return to neutral black/blue. Roles must never leak through color,
> glow, sound, layout, timing, or DOM. A player inspecting the DOM must not
> learn another player's role. Treat this as a security property, not a style rule.

---

## PHASE 5 — MAGICUI (last, exactly four)

Add **only** these four. Not the library. The other ~74 components are
landing-page candy that will drag this toward the generic look DESIGN.md
explicitly bans.

| Component | Where | Why it earns its place |
|---|---|---|
| `border-beam` | Selected target cards | DESIGN.md's motion vocabulary literally lists **"border-trace"**. This is that. |
| `number-ticker` | Live vote tally | `game:vote_count` updates need to feel consequential. |
| `confetti` (fireworks) | City win | `MVPv1.0.md:23` literally specifies fireworks on City win. |
| `blur-fade` | Cascades | DESIGN.md's **"cascade"** and **"held-arrival"** patterns. |

**Why last:** effects added before tokens exist will hardcode their own colors,
and you'll be back to 4,417 hex values. Retheme each to tokens on arrival.

### Reduced motion — the one-line fix

Only **3 of magicui's 78** components respect `prefers-reduced-motion`, and
shadcn has **zero**. This looks like a dealbreaker. It isn't: magicui is built
on `motion/react`, which supports a global switch.

Wrap the app root:

```tsx
<MotionConfig reducedMotion="user">
```

That covers every motion-based component at once. **Do not hand-patch 78
components.** The queue (§5) reads the same signal to zero its beat durations.
Two lines total, and the accessibility gap is closed.

---

## 6. DEFINITION OF DONE

> **A token is not enough. It must be the RIGHT token.**
> Phase 2 shipped a Dialog at `rounded-md` (10px) when DESIGN.md specifies
> `modal-default.rounded: {rounded.lg}` (16px). Both are tokens. The grep passed.
> The design was still wrong. **Check each component against its named spec in
> DESIGN.md's `components:` block — not merely against "did I use a variable".**

> **The hex grep is NOT sufficient.** It catches colors only. Radius, duration,
> and spacing escape it. Phase 2 shipped `duration-200` — the exact anti-pattern
> DESIGN.md names ("avoid 200ms hero fades") — plus `space-y-1.5` (6px, off the
> 8px rhythm), and passed every check. Run **all three** greps below.

A phase is done when **all** of these hold:

- [ ] `grep -rE "#[0-9A-Fa-f]{6}" apps/client/src/` → **zero** outside `tokens.css`
- [ ] `grep -rE "\b(duration|gap|p|px|py|m|mt|mb|space-x|space-y|rounded)-[0-9]" apps/client/src/` → **zero** (Tailwind default-scale values bypass the token system)
- [ ] `grep -rE "\b(bg|text|border|ring)-(slate|gray|zinc|neutral|stone|red|blue|green|rose|sky)-[0-9]" apps/client/src/` → **zero**
- [ ] `grep -rE "text-\[[0-9]+(px|rem)\]" apps/client/src/` → **zero**. Font sizes always come from typography tokens. Phase 4 shipped `text-[40px]` on the same element as `text-headline-display`, silently overriding the token it appeared to honor.

> ### ⚠️ ARBITRARY PADDING IS REQUIRED — do not "fix" it
>
> An earlier version of this brief banned **all** `-[Npx]` values. That was wrong
> and it caused a regression: DESIGN.md's `components:` block specifies paddings
> that are deliberately **off** the 8px spacing scale, and there is no token that
> can express them:
>
> | Component | Spec padding | Nearest token | Correct class |
> |---|---|---|---|
> | `button-primary` | `12px 18px` | none | `py-[12px] px-[18px]` |
> | `button-secondary` / `-danger` | `12px 16px` | none | `py-[12px] px-md` |
> | `input-default` | `12px 14px` | none | `py-[12px] px-[14px]` |
> | `badge-default` | `4px 8px` | xs/sm | `py-xs px-sm` |
> | `room-code-chip` | `10px 12px` | none | `py-[10px] px-[12px]` |
> | `toast-info` | `12px 14px` | none | `py-[12px] px-[14px]` |
>
> **When DESIGN.md's `components:` block names an exact px padding, use it
> literally — arbitrary value or not.** The spacing scale governs *layout*
> (page padding, gaps, stacks); the `components:` block governs *component
> internals* and outranks the scale for those. "Nearest token" is a design
> change, and you do not have authority to make one.
>
> The spacing-scale grep applies to layout only. If a check and DESIGN.md
> conflict, **DESIGN.md wins and you STOP and report (§7)** — never silently
> break the spec to turn a grep green.
- [ ] `grep -rn "material-symbols" apps/client/src/` → **zero**. That font is never loaded; the ligature names render as raw text ("erso", "content_copy"). Icons are **lucide-react**, always.
- [ ] `grep -rnE "^import \{[^}]*(Player|GameState|RoomSettings|ServerEvents|Phase|Role|Winner|DawnResult|VoteResult)" apps/client/src/` → **zero**. These are types; they need `import type` or the app crashes at runtime while typechecking clean.
- [ ] Every component matches its named `components:` spec in DESIGN.md, field by field
- [ ] No constant is retyped — all imported from `packages/types`
- [ ] Every interactive element ≥ 44×44px
- [ ] Renders correctly at **320px** and 375px
- [ ] 12-character names truncate cleanly
- [ ] Every annotated board state is implemented, not just the default
- [ ] `prefers-reduced-motion` is honored (verify by toggling it)
- [ ] No role leaks through color, glow, layout, sound, timing, or DOM in public phases
- [ ] Queue tests pass — paste the output
- [ ] No Marvel/DC/identifiable IP anywhere
- [ ] No gold accent; crimson only for Mafia/danger/destructive
- [ ] It does not look like default shadcn, Linear, Vercel, Notion, Discord, or Slack

---

## 6a. THE RENDER GATE — NEVER CLAIM WHAT YOU HAVE NOT SEEN

> **A screen you have not watched render is a screen you have not built.**

Phase 4 was reported as "the grid structure is now verified and ready to be
safely reused." The app was rendering a **blank page on every route** —
`#root` innerHTML length `0`. Nothing had ever been seen. The claim was
impossible, and a reviewer found it in ninety seconds by opening a browser.

**Before reporting ANY screen, you MUST:**

1. Run `pnpm dev`.
2. Load the route.
3. Confirm `document.getElementById('root').innerHTML.length > 0`.
4. Screenshot at **375px AND 320px**.
5. Put the screenshots and the `#root` length in your report.

**No screenshot, no review. The report is rejected unread.**

**A passing typecheck is NOT a rendering app.** The crash that blanked the app
was `import { GameState }` instead of `import type { GameState }`. TypeScript
erases types at runtime; `tsc --noEmit` passes; the browser throws
`does not provide an export named 'GameState'` and React never mounts.
`@mafia/types` exports 28 values and 13 types — **every type must use
`import type`.** `socketClient.ts` is the correct pattern.

Never write "verified", "confirmed", or "works" about anything you have not
watched happen. Say "typechecks" if it typechecks. Say "untested" if untested.
An honest "I could not run it" is worth more than a confident false claim,
because the false claim is what gets built on.

## 6b. THE GREPS ARE A FLOOR, NOT THE GOAL

> **Do not optimize for the checks. They are a smoke alarm, not a fire code.**

Observed failures, all of which passed every automated check:

- A Dialog at `rounded-md` where the spec named `{rounded.lg}` — a token, the
  wrong one. Grep silent, design wrong.
- `space-x-2` (8px) renamed to `gap-sm` (8px) to satisfy a grep, while the
  actual defect — Confirm and Cancel 8px apart on the eliminate-a-player modal
  — went untouched. **Renaming a value is not fixing it.**
- `react.svg` **deleted** with the reason "to satisfy strict grep."

**Never delete a file, rename a value, or suppress a check to make a grep pass.**
If a check fires on something that is not a real violation, say so and leave it.
A green check on a wrong design is worse than a red one, because it stops anyone
from looking.

The greps catch mechanical drift. **Only reading DESIGN.md catches design drift.**

## 7. WHEN YOU ARE UNSURE — STOP

You will hit ambiguity this brief doesn't cover. When you do:

**Report it. Do not resolve it yourself. Do not guess.**

Specifically, **always stop** for: any mockup/spec conflict beyond the four
listed in §4; anything requiring a new route, phase, socket event, payload
field, timer, role, or setting (DESIGN.md forbids all of these — *"no new
screens, routes, socket events, payload fields, timers, roles, settings, host
tools, spectator behavior, or game rules"*); any art or copy decision; any
license question.

A wrong guess that looks plausible is worse than a question, because it ships.

---

## APPENDIX A — Key constants (reference only; ALWAYS import, never retype)

```ts
ROOM_CODE_LENGTH = 5
ROOM_CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'   // 31 chars, no I/L/O/0/1
NAME_MIN_LENGTH = 1 ; NAME_MAX_LENGTH = 12
NAME_PATTERN = /^[A-Za-z0-9 ]+$/
AVATAR_MIN_ID = 1 ; AVATAR_MAX_ID = 15

DEFAULT_DISCUSSION_TIMER = 150 ; DISCUSSION_TIMER_OPTIONS = [60,120,150,180,240,300]
DEFAULT_VOTE_TIMER      = 10  ; VOTE_TIMER_OPTIONS       = [10,15,20,30]
DEFAULT_NIGHT_TIMER     = 10  ; NIGHT_TIMER_OPTIONS      = [10,15,20,30]

type Role  = 'villager' | 'mafia' | 'doctor' | 'detective'
type Phase = 'lobby' | 'countdown' | 'role_reveal' | 'night' | 'dawn'
           | 'discussion' | 'voting' | 'vote_results' | 'game_over'
type Winner = 'city' | 'mafia'
type ConnectionStatus = 'connecting' | 'connected' | 'disconnected' | 'reconnecting'
```

## APPENDIX B — Fixed timings (DESIGN.md; motion must fit inside these, never extend them)

| Moment | Duration | Owner |
|---|---|---|
| Countdown | 10s | server (`game:countdown`) |
| Welcome | 2s | client |
| Hide Phone | 5s | client |
| Dawn hold | 3s | **client (queue)** |
| Vote Results hold | 3s | **client (queue)** |
| Night / Discussion / Voting | settings ranges | server (`timerExpiresAt`) |

> Use cinematic motion to **stage the existing screens, not to add waiting.**
> Prefer fade-cross, dolly-in, border-trace, cascade, held-arrival.
> Avoid springy phase transitions and 200ms hero fades.

## APPENDIX C — Source documents

| File | What it governs |
|---|---|
| `Designs/mafia_midnight_comic_noir/DESIGN.md` | **Visual truth.** Tokens + rules. |
| `Sourceoftruth.md` | **Contract truth.** Events, types, constants, state machine. |
| `flow.md` | Screen-by-screen flow, 20 screens |
| `layout.md` | Stack rationale, monorepo split |
| `rules.md` | Game rules |
| `edgecases.md.md` | Edge cases — read before Phase 4 |
| `MVPv1.0.md` | Original product intent |
| `Designs/*/screen.png` | Annotated state boards — **build every state** |
| `Designs/*/code.html` | Layout reference **only**. See Law 2. |
