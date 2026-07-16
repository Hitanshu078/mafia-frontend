> **What this is:** The canonical contract for the MAFIA project. Variable names, event shapes, state machines, server responsibilities, error codes, and rules — all consolidated. When this document and any other document disagree, **this document wins**, with one exception: `GameRules.md` is the authority on gameplay rules themselves.
> 

> **Audience:** The whole team. Especially the **server-side engineer** building the backend that the frontend's mock socket currently substitutes for.
> 

> **Status:** Frontend MVP under build against a typed mock socket. Backend not yet built. The mock socket's interface is the contract the eventual backend MUST implement byte-for-byte.
> 

> **Precedence (when sources disagree):**
> 
> 
> ```
> GameRules.md  >  sourceoftruth.md  >  ProductRequirement.md  >  baseworkplan.md  >  cursorprompts/*  >  stitchprompts/*
> ```
> 

---

## 1. Identity

| Field | Value |
| --- | --- |
| Project name | MAFIA |
| MVP version | 1.0 |
| Game type | Real-time multiplayer social-deduction (Mafia/Werewolf variant) |
| Platform | Browser, mobile-first (375px portrait baseline), works on desktop |
| Player range | 5 minimum, 15 maximum per room |
| Session model | Anonymous, no auth, no accounts, localStorage-based |
| Connectivity | Real-time bidirectional via WebSocket (Socket.io) |
| Current state | Frontend in active build; backend not yet started |

---

## 2. Architecture Invariants

These are non-negotiable. Any design that violates one of these is wrong by definition.

1. **Server is authoritative for all game state.** Roles, kills, saves, vote tallies, win checks, phase transitions — all server-computed. Clients send intent events and receive state updates. They never advance phases on their own.
2. **One socket per session token.** If a player opens the game in a second tab, the server disconnects the older socket.
3. **One room per player at a time.** Joining a new room dissolves any prior membership for that session token.
4. **Roles never leak.** A player's role is sent only to that player (and only when they need it). No role information appears in URLs, query params, broadcast payloads, or any data sent to other clients.
5. **Timers are absolute UTC milliseconds.** Server sends `timerExpiresAt` as `number` (UTC ms since epoch). Clients compute remaining time locally. Server never sends "secondsRemaining."
6. **Phase transitions are server-driven.** Client never sets `phase`. Client receives `game:phase` events and updates its mirror.
7. **Win conditions are checked at exactly two points:** after night resolution and after day-vote resolution. Never mid-phase.
8. **Single in-game route on the client (`/game/[code]`).** Phases are rendered via a state-driven router. No phase-specific URLs. `replaceState` is used so the browser back button doesn't cycle through phases.
9. **Mock socket and real socket share an interface.** The frontend's `lib/mockSocket.ts` and the eventual `lib/socket.ts` (real `socket.io-client`) both expose `.on / .off / .emit / .connect / .disconnect`. The bridge function `bindSocketToStore` is identical for both.
10. **Reconnection is by `sessionToken`.** On reconnect, client emits `player:rejoin { sessionToken }`. Server replies with `player:reconnected { gameState }` reflecting current phase. Server holds a 30-second grace window for in-game reconnection (varies for lobby: also 30s).

---

## 3. Naming Conventions

### 3.1 Event names

- Format: `<domain>:<verb_or_object>` lowercase, snake-internal.
- Client → Server uses **imperative verbs** indicating intent: `room:create`, `game:start`, `game:night_action`, `game:vote`, `room:kick`.
- Server → Client uses **past-tense or noun** indicating fact: `room:created`, `room:updated`, `game:dawn`, `game:vote_results`, `player:reconnected`.

### 3.2 IDs

| ID | Format | Generator |
| --- | --- | --- |
| `roomCode` | 5 uppercase chars from alphabet `ABCDEFGHJKMNPQRSTUVWXYZ23456789` (excludes `0, O, 1, I, L`) | Server, via `nanoid` with custom alphabet; check uniqueness against active rooms before issue. |
| `playerId` | UUID v4 string | Server, on first `room:create` or `room:join`. Stable for the lifetime of the player's session. |
| `sessionToken` | UUID v4 string | Server, on `room:create` or `room:join`. Stored in client localStorage. Used by `player:rejoin` to restore session. |

### 3.3 TypeScript naming

- Types & interfaces: `PascalCase` (e.g., `Player`, `RoomSettings`, `DawnResult`).
- Union string literals: lowercase snake (`'role_reveal'`, `'vote_results'`).
- Function & variable names: `camelCase` (`applyDawnResult`, `mySubmittedAction`).
- Store action prefix: `apply<EventName>` for each `ServerEvent` (e.g., `applyRoomJoined`, `applyDawnResult`).

### 3.4 File & folder

- Components: `PascalCase.tsx`.
- Hooks: `useX.ts`.
- Stores: `xStore.ts`.
- Libs: `lowercaseOrCamel.ts`.
- Routes: Next.js conventions (`page.tsx`, `layout.tsx`, `error.tsx`, `not-found.tsx`).

---

## 4. Type Contract (verbatim)

All of the following lives in **`src/lib/types.ts`** on the client. The server must produce and consume these exact shapes.

```tsx
export type Role = 'villager' | 'mafia' | 'doctor' | 'detective';

export type Phase =
  | 'lobby'
  | 'countdown'
  | 'role_reveal'
  | 'night'
  | 'dawn'
  | 'discussion'
  | 'voting'
  | 'vote_results'
  | 'game_over';

export type Winner = 'city' | 'mafia';

export type ConnectionStatus =
  | 'connecting'
  | 'connected'
  | 'disconnected'
  | 'reconnecting';

export type ErrorCode =
  | 'not_found'
  | 'full'
  | 'in_progress'
  | 'duplicate_name'
  | 'rate_limit'
  | 'invalid_action'
  | 'not_host'
  | 'not_alive'
  | 'generic';

export interface Player {
  id: string;             // playerId (UUID v4)
  name: string;           // 1–12 chars, alphanumeric + spaces, unique within room
  avatarId: number;       // 1..15 inclusive
  isAlive: boolean;
  isHost: boolean;
  isConnected: boolean;
  role?: Role;            // present only when (a) it's the player's own role,
                          //   or (b) the recipient is a spectator/game-over and
                          //   the server intentionally exposes it.
}

export interface RoomSettings {
  discussionTimer: number;   // seconds; one of: 60, 120, 150, 180, 240, 300
  voteTimer: number;         // seconds; one of: 10, 15, 20, 30
  nightTimer: number;        // seconds; one of: 10, 15, 20, 30
  roleRevealOnDeath: boolean;
  allowHostExtension: boolean;
  soundEffects: boolean;
}

export interface DawnResult {
  killed: { id: string; name: string; role?: Role } | null;
  saved: boolean;
}

export interface VoteResult {
  tally: Record<string, string[]>;   // candidatePlayerId -> voterPlayerIds[]
  eliminated: { id: string; name: string; role?: Role } | null;
  tie: boolean;
  allAbstained: boolean;
}

export interface DetectiveEntry {
  round: number;
  targetId: string;
  targetName: string;
  isMafia: boolean;
}

export interface GameOverPayload {
  winner: Winner;
  roles: Record<string, Role>;       // playerId -> role for ALL players
  leaderboard: string[];             // playerIds of winners, order significant
  rounds: number;                    // total rounds played
}

export interface ReconnectedGameState {
  phase: Phase;
  round: number;
  timerExpiresAt: number | null;
  players: Player[];
  settings: RoomSettings;
  myRole?: Role;
  myAllies?: { id: string; name: string }[];   // mafia only
  doctorLastProtected?: string | null;         // doctor only
}
```

---

## 5. Socket Event Catalog

### 5.1 Client → Server (`ClientEvents`)

| Event | Payload | Ack (callback) | Who can fire | Server effect |
| --- | --- | --- | --- | --- |
| `room:create` | `{ playerName: string; avatarId: number }` | — | Any unauthenticated socket | Generate `roomCode` + `sessionToken` + `playerId`. Create room with sender as sole player and host. Emit `room:created` to sender. |
| `room:join` | `{ code: string; playerName: string; avatarId: number }` | — | Any unauthenticated socket | Validate code, capacity, name uniqueness. On success: add player, emit `room:joined` to sender, broadcast `room:updated` to room. On failure: emit `room:error` to sender. |
| `room:leave` | — | — | Any player in a room | Remove player from room. If host: transfer host to earliest-joined remaining player (`room:host_transferred`). Broadcast `room:updated`. If empty: destroy room. |
| `room:kick` | `{ targetId: string }` | — | Host only | Validate sender is host. Remove `targetId` from room. Emit `room:kicked` to that socket. Broadcast `room:updated`. |
| `room:settings` | `Partial<RoomSettings>` | — | Host only, phase=='lobby' | Validate values against allowed ranges. Merge into `RoomSettings`. Broadcast `room:updated`. |
| `room:check` | `{ code: string }` | `(res: { exists: boolean; status: 'lobby' | 'in_game' | 'finished' | 'not_found' | 'full' }) => void` | Any socket | Look up room. Respond via ack with status. No state change. |
| `game:start` | — | — | Host only, phase=='lobby', `players.length >= 5` | Begin pre-game countdown (10s). Broadcast `game:countdown` then `game:phase: countdown`. After 10s: assign roles, broadcast `game:phase: role_reveal`, send each player their `game:role` privately. |
| `game:cancel_start` | — | — | Host only, phase=='countdown' | Abort countdown. Broadcast `game:cancelled`. Set phase back to `lobby`. |
| `game:acknowledge_role` | — | — | Any player, phase=='role_reveal' | Mark this player as ready. When all alive players acknowledge (or timeout 20s grace): broadcast `game:phase: night` with `round: 1` and `timerExpiresAt`. |
| `game:night_action` | `{ targetId: string }` | — | Any LIVING player whose role has a night action (mafia/doctor/detective), phase=='night', not yet submitted | Validate (see §6.4). Record action. Emit `game:night_ack { success: true }` to sender. When all required actions in (or timer expires): resolve night, advance phase. |
| `game:vote` | `{ targetId: string }` | — | Any LIVING player, phase=='voting', not yet voted, `targetId !== sender.id` | Record vote. Broadcast `game:vote_count` to all in room. If all alive players voted: extend timer by 0 (immediate advance) — see §6.6 auto-extension rule. |
| `game:extend_timer` | — | — | Host only, phase=='discussion', `settings.allowHostExtension`, current elapsed + 30 ≤ 300 | Extend discussion timer by 30 seconds. Broadcast `game:phase` with new `timerExpiresAt`. |
| `game:play_again` | — | — | Any player, phase=='game_over' | Reset room to lobby state, preserve `settings`, mark all `isAlive: true`, clear roles. Broadcast `room:updated` and `game:phase: lobby`. |
| `player:rejoin` | `{ sessionToken: string }` | — | Any reconnecting socket | Look up session. If valid and active: reattach socket, emit `player:reconnected { gameState }` to sender, broadcast `room:updated` (mark `isConnected: true`). If invalid: emit `room:error { code: 'not_found' }`. |

### 5.2 Server → Client (`ServerEvents`)

| Event | Payload | When | Recipients |
| --- | --- | --- | --- |
| `room:created` | `{ code: string; player: Player; sessionToken: string }` | After `room:create` succeeds | Sender only |
| `room:joined` | `{ code: string; player: Player; sessionToken: string; players: Player[]; settings: RoomSettings }` | After `room:join` succeeds | Sender only |
| `room:updated` | `{ players: Player[]; settings: RoomSettings }` | Any change to roster, connection status, or settings | All players in room |
| `room:error` | `{ code: ErrorCode; message: string; suggestedName?: string }` | Any rejected client action | Sender only |
| `room:kicked` | — | This socket was kicked by host | The kicked socket only |
| `room:host_transferred` | `{ newHostId: string; newHostName: string }` | Host left or was kicked | All players in room |
| `room:expired` | — | Room hit 15-min idle | All sockets in room |
| `game:countdown` | `{ seconds: number; expiresAt: number }` | Pre-game countdown initiated | All players in room |
| `game:cancelled` | — | Host cancelled pre-game countdown | All players in room |
| `game:role` | `{ role: Role; allies?: { id: string; name: string }[] }` | After role assignment, role-reveal phase | Each player privately (their role only; mafia also get allies) |
| `game:phase` | `{ phase: Phase; round: number; timerExpiresAt: number | null }` | Phase transitions | All players in room |
| `game:night_ack` | `{ success: boolean }` | After accepting `game:night_action` | Sender only |
| `game:dawn` | `DawnResult` | Night resolution complete | All players in room |
| `game:detective_result` | `DetectiveEntry` | Detective's investigation resolved | Detective only |
| `game:vote_count` | `{ votesIn: number; totalVoters: number }` | A vote was cast (or expired) | All players in room |
| `game:vote_extension` | `{ newExpiresAt: number }` | Auto +5s extension triggered (once per voting round) | All players in room |
| `game:vote_results` | `VoteResult` | Voting phase complete | All players in room |
| `game:over` | `GameOverPayload` | Win condition met | All players in room |
| `player:reconnected` | `{ gameState: ReconnectedGameState }` | After valid `player:rejoin` | Reconnecting socket only |

### 5.3 Important payload rules

- **`role` field on `Player`:** present in `room:updated` only for: (a) the recipient's own player record, OR (b) any player record when the recipient is a spectator (eliminated) — server decides per-recipient at broadcast time.
- **`role` field on `DawnResult.killed` and `VoteResult.eliminated`:** present when `settings.roleRevealOnDeath === true`; otherwise omitted.
- **`finalRoles` in `GameOverPayload`:** ALWAYS includes every player's role. Game over reveals everything regardless of `roleRevealOnDeath`.

---

## 6. Game State Machine (server enforces)

### 6.1 Phase transitions

```
                                    ┌─────────────────────┐
                                    │     LOBBY           │
                                    └──────────┬──────────┘
                                               │ host fires game:start (>=5 players)
                                               ▼
                                    ┌─────────────────────┐
                                    │   COUNTDOWN (10s)   │
                                    └──────────┬──────────┘
                                               │ countdown → 0   ◄── host cancel returns to LOBBY
                                               ▼
                                    ┌─────────────────────┐
                                    │    ROLE_REVEAL      │
                                    └──────────┬──────────┘
                                               │ all alive acknowledge (or 20s grace)
                                               ▼
                       ┌──────────────►┌─────────────────────┐
                       │               │   NIGHT (10–30s)    │
                       │               └──────────┬──────────┘
                       │                          │ all required actions in OR timer expires
                       │                          ▼
                       │               ┌─────────────────────┐
                       │               │       DAWN          │ (resolve kill/save/investigate)
                       │               └──────────┬──────────┘
                       │                          │
                       │           ┌──────────────┴───────────────┐
                       │           │ win condition met            │ continue
                       │           ▼                              ▼
                       │  ┌────────────────┐         ┌─────────────────────┐
                       │  │  GAME_OVER     │         │  DISCUSSION (60–300s)│
                       │  └────────────────┘         └──────────┬──────────┘
                       │                                        │ timer expires (or host max-extend)
                       │                                        ▼
                       │                             ┌─────────────────────┐
                       │                             │    VOTING (10–30s)   │
                       │                             └──────────┬──────────┘
                       │                                        │ all alive voted OR timer expires
                       │                                        ▼
                       │                             ┌─────────────────────┐
                       │                             │   VOTE_RESULTS      │ (resolve elimination)
                       │                             └──────────┬──────────┘
                       │                                        │
                       │                       ┌────────────────┴──────────────┐
                       │                       │ win condition met             │ continue
                       │                       ▼                               │
                       │              ┌────────────────┐                       │
                       │              │   GAME_OVER    │                       │
                       │              └────────────────┘                       │
                       │                                                       │
                       └───────────────────────────────────────────────────────┘ next round
```

### 6.2 Role assignment

Per `ProductRequirement.md §4`. Distribution by player count:

| Players | Mafia | Doctor | Detective | Villagers |
| --- | --- | --- | --- | --- |
| 5 | 1 | 1 | 1 | 2 |
| 6 | 1 | 1 | 1 | 3 |
| 7 | 2 | 1 | 1 | 3 |
| 8 | 2 | 1 | 1 | 4 |
| 9 | 2 | 1 | 1 | 5 |
| 10 | 3 | 1 | 1 | 5 |
| 11 | 3 | 1 | 1 | 6 |
| 12 | 3 | 1 | 1 | 7 |
| 13 | 4 | 1 | 1 | 7 |
| 14 | 4 | 1 | 1 | 8 |
| 15 | 4 | 1 | 1 | 9 |

**Algorithm:** Fisher-Yates shuffle of role array, assign by index. Cryptographically random seed.

### 6.3 Night resolution order (server)

Per `GameRules.md §4`. Executed exactly in this order:

1. Apply Doctor's `protection` to the chosen player (state flag, not yet resolved).
2. Apply Mafia's `kill` to the chosen target.
3. If `mafiaKillTarget === doctorProtectionTarget`: kill is blocked. `DawnResult = { killed: null, saved: true }`. Mafia is NOT told their kill was specifically blocked by the Doctor.
4. If `mafiaKillTarget` is unprotected: that player's `isAlive = false`. `DawnResult.killed = { id, name, role? }`.
5. If Detective submitted: compute `isMafia` boolean (true if target's `role === 'mafia'`). Emit `game:detective_result` privately to Detective.
6. Run **win condition check** (§6.7).
7. Broadcast `game:dawn` to room, then `game:phase: dawn` (transient 3s), then `game:phase: discussion` (or `game:phase: game_over` if win condition met).

### 6.4 Night action validation

For each `game:night_action`:

| Role | Valid targets | Invalid → emit `room:error.code` |
| --- | --- | --- |
| `mafia` | Living, non-mafia, non-self | `invalid_action` |
| `doctor` | Living (including self) AND `targetId !== doctorLastProtected` | `invalid_action` |
| `detective` | Living, non-self | `invalid_action` |
| `villager` | (no action accepted) | `invalid_action` |

Additional rules:

- Player must be alive (`not_alive` if dead).
- Phase must be `night` (`invalid_action` otherwise).
- Player must not have already submitted this round (`invalid_action` on second submit; the first is final).

### 6.5 Mafia kill tie-break

When multiple Mafia members vote:

1. Tally Mafia votes by `targetId`.
2. Pick the `targetId` with the most votes.
3. **Tie:** select one of the tied targets uniformly at random.
4. **Only one Mafia voted:** that vote determines the target.
5. **No Mafia voted:** no kill this night. `DawnResult.killed = null, saved = false`.

### 6.6 Day vote rules

Per `GameRules.md §4`:

- Each living player may vote at most once. Vote is final once cast.
- A player CANNOT vote for themselves (server rejects with `invalid_action`).
- Abstaining = not voting before the timer expires.
- **Auto-extension:** if at the moment the discussion-vote timer would expire any living player has not voted, grant a one-time +5 second extension. Emit `game:vote_extension { newExpiresAt }`. After the extension, no further extensions; un-voted players become abstainers.
- **Resolution:**
    - Player with the most votes → eliminated.
    - **Tie** for the most votes → NO ONE eliminated, broadcast `VoteResult { tie: true, eliminated: null, ... }`.
    - **All abstain** (no votes cast) → NO ONE eliminated, broadcast `VoteResult { allAbstained: true, eliminated: null, ... }`.
    - **Only one vote cast:** that player has the majority (1 > 0) → eliminated.
- After resolution, run **win condition check**.

### 6.7 Win conditions

Check at exactly two moments: after night resolution (§6.3 step 6) and after day-vote resolution (§6.6).

Let `M = count(living players where role === 'mafia')`, `C = count(living players where role !== 'mafia')`.

| Condition | Winner |
| --- | --- |
| `M === 0` | `'city'` |
| `M >= C` | `'mafia'` |
| otherwise | game continues |

On win: server emits `game:over { winner, roles, leaderboard, rounds }` where:

- `roles` includes every player's role (winners and losers).
- `leaderboard` is the array of `playerId`s of the winning team, ordered by join time.
- `rounds` is the total round count (1-indexed; if game ended in Night 1's dawn, `rounds = 1`).

Then emit `game:phase: game_over`.

---

## 7. Constants & Magic Numbers

```tsx
// Player limits
export const MIN_PLAYERS = 5;
export const MAX_PLAYERS = 15;

// Names
export const NAME_MIN_LENGTH = 1;
export const NAME_MAX_LENGTH = 12;
export const NAME_PATTERN = /^[A-Za-z0-9 ]+$/;

// Avatars
export const AVATAR_MIN_ID = 1;
export const AVATAR_MAX_ID = 15;

// Room codes
export const ROOM_CODE_LENGTH = 5;
export const ROOM_CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // 31 chars
// → 31^5 ≈ 28.6M combinations; check uniqueness against active rooms.

// Timers (seconds) — default values
export const DEFAULT_DISCUSSION_TIMER = 150;
export const DEFAULT_VOTE_TIMER = 10;
export const DEFAULT_NIGHT_TIMER = 10;

// Timer ranges (validate `room:settings`)
export const DISCUSSION_TIMER_OPTIONS = [60, 120, 150, 180, 240, 300];
export const VOTE_TIMER_OPTIONS = [10, 15, 20, 30];
export const NIGHT_TIMER_OPTIONS = [10, 15, 20, 30];

// Default settings (apply on room creation)
export const DEFAULT_SETTINGS: RoomSettings = {
  discussionTimer: 150,
  voteTimer: 10,
  nightTimer: 10,
  roleRevealOnDeath: true,
  allowHostExtension: true,
  soundEffects: true,
};

// Game phases — fixed durations
export const PREGAME_COUNTDOWN_SECONDS = 10;
export const ROLE_REVEAL_GRACE_SECONDS = 20;  // server advances even if not all ack
export const DAWN_HOLD_SECONDS = 3;
export const VOTE_RESULTS_HOLD_SECONDS = 3;

// Host extension
export const HOST_EXTENSION_INCREMENT_SECONDS = 30;
export const MAX_DISCUSSION_TOTAL_SECONDS = 300;

// Voting auto-extension (one-time per voting round)
export const VOTE_AUTO_EXTENSION_SECONDS = 5;

// Reconnection grace
export const RECONNECT_GRACE_SECONDS_LOBBY = 30;
export const RECONNECT_GRACE_SECONDS_INGAME = 30;
export const RECONNECT_GRACE_SECONDS_COUNTDOWN = 15;

// Room expiration
export const ROOM_IDLE_EXPIRATION_SECONDS = 900;   // 15 minutes
export const EMPTY_ROOM_DESTROY_SECONDS = 300;      // 5 minutes if all disconnected
```

---

## 8. Server Responsibilities (what the backend does)

1. **Room lifecycle:** create, join, leave, kick, host-transfer, expire, destroy.
2. **Session management:** issue `sessionToken`, bind socket to session, enforce one-socket-per-token.
3. **Role assignment:** Fisher-Yates shuffle by distribution table.
4. **Phase orchestration:** broadcast `game:phase` transitions per the state machine; manage absolute `timerExpiresAt`.
5. **Action validation:** every `game:night_action` and `game:vote` is validated against the rules in §6.4 and §6.6.
6. **Night resolution:** order per §6.3.
7. **Vote tallying & tie-breaking** per §6.6.
8. **Win condition checks** at the two designated moments (§6.7).
9. **Selective broadcasting:** strip roles from `room:updated.players` for non-spectator, non-self recipients.
10. **Reconnection handshake:** validate token, restore session, send `player:reconnected`.
11. **Rate limiting** (basic): reject obvious flood patterns from a single socket.
12. **Validation of every inbound payload via Zod** (per Workplan.md §2). Never trust shape, range, or type.

**The server NEVER:**

- Trusts client-sent role values, phase values, or `isAlive` flags.
- Sends another player's role to anyone who shouldn't see it.
- Allows a non-host to fire host-only events.
- Allows actions outside the current phase.
- Accepts a second submission from the same player in the same phase.
- Persists user data beyond the lifetime of a room (no cross-game memory in MVP).

---

## 9. Client Responsibilities (what the frontend does)

1. **Render server-broadcast state.** Period. No client-computed game truth.
2. **Optimistic UI** for `game:night_action` and `game:vote` — mirror the local intent immediately, reconcile on next server event, rollback on `room:error`.
3. **Local timer ticking** at 100ms from absolute `timerExpiresAt`.
4. **Session persistence** in localStorage (`sessionToken`, `playerId`, `lastRoomCode`, `playerName`, `avatarId`).
5. **Reconnection** via `player:rejoin { sessionToken }` after socket reconnect.
6. **UI-only state** (drawer open, modal open, audio unlock flag, reduced-motion flag).
7. **Detective journal** — purely client-side memory of past `game:detective_result` events. Never sent back to the server.
8. **Defensive validation** of inbound socket payloads — log and ignore malformed events; never crash on bad shape.
9. 

---

## 10. Error Code Catalog (`room:error.code`)

| Code | Meaning | Client UX |
| --- | --- | --- |
| `not_found` | Room code doesn't match any active room | "No room with code [X]." |
| `full` | Room has 15 players | "This room is full (15/15)." |
| `in_progress` | Room exists but game has started | "This game has already started." |
| `duplicate_name` | Name already taken in this room (carries `suggestedName`) | Show suggested-name chip in NameEntry |
| `rate_limit` | Too many requests too quickly (or multi-tab takeover) | Toast or full-screen banner |
| `invalid_action` | Action not valid in current phase/role/state | Toast (red) |
| `not_host` | Host-only action attempted by non-host | Toast (red) |
| `not_alive` | Action attempted by eliminated player | Toast (red) |
| `generic` | Unspecified server error | "Something went wrong." |

`room:error.message` is the human-readable string the client may surface directly (or substitute its own copy). `code` is the canonical machine identifier — clients switch on `code`, not `message`.

---

## 11. Session & Reconnection Protocol

### 11.1 Initial session creation

1. Client emits `room:create` or `room:join`.
2. Server responds with `room:created` or `room:joined` carrying `sessionToken`.
3. Client stores `{ sessionToken, playerId, lastRoomCode, playerName, avatarId }` in localStorage under key `mafia-session`.

### 11.2 Reconnect flow

1. Socket disconnect detected (transport-level).
2. Client's socket.io-client auto-reconnects with exponential backoff (1s → 5s max).
3. On `connect` event after a previous `disconnect`:
    - Client reads `sessionToken` from `sessionStore`.
    - Client emits `player:rejoin { sessionToken }`.
4. Server validates:
    - Token exists in active session map → proceed.
    - Player's room still exists → proceed.
    - Player is within reconnect grace window → proceed.
    - Otherwise: emit `room:error { code: 'not_found' }`.
5. On success: server emits `player:reconnected { gameState }` to that socket only. Server also broadcasts `room:updated` (marking `isConnected: true`).
6. Client applies `gameState` via `applyReconnected` action → UI snaps to current phase.

### 11.3 Multi-tab takeover

When server detects a `player:rejoin` from a session token that already has an active socket:

- Disconnect the older socket. Old socket sees `disconnect`.
- The old tab will try to reconnect; server rejects with `room:error { code: 'rate_limit', message: 'Active in another tab' }`.
- Client UI handles this with the "active in another tab" banner.

---

## 12. Persistence Model

### 12.1 Server (in-memory for MVP; Redis optional)

```tsx
// In-memory Map<roomCode, Room>
interface Room {
  code: string;
  hostPlayerId: string;
  status: 'lobby' | 'in_game' | 'finished';
  settings: RoomSettings;
  players: Map<playerId, Player>;
  sockets: Map<playerId, Socket>;
  createdAt: number;
  lastActivity: number;
  gameState?: ActiveGameState;   // present when status === 'in_game'
}

interface ActiveGameState {
  phase: Phase;
  round: number;
  timerExpiresAt: number | null;
  timerHandle: NodeJS.Timeout;
  nightActions: {
    mafiaVotes: Map<playerId, targetId>;
    doctorProtection: targetId | null;
    detectiveInvestigation: targetId | null;
    doctorLastProtected: targetId | null;
  };
  dayVotes: Map<voterId, targetId>;
  voteExtensionUsed: boolean;
  eliminationLog: Array<{ round: number; phase: 'night' | 'day';
                          playerId: string; role: Role }>;
  rolesByPlayerId: Map<playerId, Role>;
  acknowledgedRoles: Set<playerId>;
}

// Session map
const sessions = new Map<sessionToken, {
  playerId: string;
  roomCode: string;
  socketId: string | null;
  disconnectedAt: number | null;   // for grace-window calculations
}>();
```

**Server cleanup jobs:**

- Every 60s: scan rooms; destroy any with `lastActivity < (now - 15min)` or `players.size === 0` for >5min.
- Every 30s: scan sessions; expire any disconnected for >grace-window.

### 12.2 Client (localStorage)

```
key: "mafia-session"
value: JSON.stringify({
  sessionToken: string | null,
  playerId: string | null,
  lastRoomCode: string | null,
  playerName: string,
  avatarId: number
})
```

Cleared on:

- User taps "Leave Game" on Game Over.
- User taps "Forget" on Landing's returning-session banner.
- `room:error { code: 'not_found' }` response to `player:rejoin`.

---

## 13. Security & Privacy Rules

These must hold without exception.

1. **Roles are sent only to the rightful recipient.** Server filters `Player.role` before broadcast on `room:updated`. Stripped for all non-self recipients unless they are a spectator (eliminated, mid-game) or the game is over.
2. **No game state is computed client-side.** A malicious player editing `gameStore` cannot affect the outcome — the server is authoritative.
3. **`sessionToken` is opaque and unguessable.** UUID v4 is sufficient for MVP.
4. **No PII collected.** No emails, no IPs stored in persistent storage (logs may keep IPs for rate limiting during a process lifetime only).
5. **Profanity filter:** not in MVP. Hosts can kick. (See `EdgeCasesand.md` EC-43.)
6. **CORS:** server restricts origins to known frontend deploy URLs.
7. **Helmet** (Express): default headers + CSP. No third-party scripts allowed on the client.
8. **WebSocket transport only.** No long-polling fallback for MVP (keeps the threat model small; we accept that very old browsers won't work — `EdgeCasesand.md` EC-44 covers the warning).

---

## 14. Edge Cases — Server-Side Behavioral Summary

The full list is `EdgeCasesand.md`. Below are the cases the server must implement explicitly:

| EC | Server behavior |
| --- | --- |
| EC-01 Host disconnects in lobby | 30s grace. After: transfer host to earliest-joined, broadcast `room:host_transferred`. If empty: destroy room. |
| EC-05 Room code collision | Regenerate until unique. Check before issue. |
| EC-07 Duplicate names | Reject `room:join` with `duplicate_name` + `suggestedName` (append integer suffix until unique). |
| EC-10 Host kick mid-countdown drops <5 | Cancel countdown, broadcast `game:cancelled`, return phase to `lobby`. |
| EC-11 Player disconnects during countdown | Pause countdown timer for 15s. If player returns: resume. If not: remove player; if `<5 remaining` cancel, else continue. |
| EC-13 Player disconnects after role reveal | 30s grace. If not back: if removal doesn't break critical role balance (≥1 Mafia, ≥1 non-Mafia, ≥5 total), remove and continue. Else: re-deal — return to lobby with toast. |
| EC-15 Mafia tie on kill vote | Pick uniformly at random from tied targets. |
| EC-16 All Mafia fail to vote | No kill. `DawnResult.killed = null, saved: false`. |
| EC-19 Doctor consecutive protection | Reject `game:night_action` with `invalid_action` if `targetId === doctorLastProtected`. (Client also greys the option, but server enforces.) |
| EC-20 Mafia targets Mafia ally | Reject with `invalid_action`. (Client also filters the candidate list.) |
| EC-22/23 Doctor/Detective dead | Skip their slot in night phase entirely. No grace timer for their action. |
| EC-24 Vote tie | No elimination. `VoteResult.tie = true`. |
| EC-25 All abstain | No elimination. `VoteResult.allAbstained = true`. |
| EC-26 Single vote cast | That vote is the majority; eliminate. |
| EC-27 Discussion extension cap | Reject `game:extend_timer` if `currentTotalSeconds + 30 > 300`. |
| EC-28 Disconnect during voting | If vote was submitted before disconnect: stands. If not: count as abstain. |
| EC-33 Everyone disconnects | Room persists 5 min for any reconnects. If none: destroy room. |
| EC-34 Host disconnects mid-game | Transfer host to earliest-joined LIVING player. If host returns, they do not regain host privileges. |
| EC-36 Stalemate | Not handled in MVP. Game can continue indefinitely. |
| EC-38 Multi-tab | One socket per token. New socket displaces old. |
| EC-41 Room idle 15min | Broadcast `room:expired`, destroy room. |
| EC-45 Player in two rooms | Joining a new room dissolves prior membership. |

---

## 15. Test Vectors (for backend developer reference)

A handful of deterministic scenarios the backend should pass:

### 15.1 5-player game role distribution

Input: 5 players join in this order — Alice, Bob, Carol, Dave, Eve. Host fires `game:start`. RNG seed = `mafia-test-5p`.

Expected: exactly 1 Mafia, 1 Doctor, 1 Detective, 2 Villagers. Each role assigned to exactly one player.

### 15.2 Doctor blocks Mafia kill

Setup: 7 players mid-game. Mafia (2 of them) both vote to kill `playerC`. Doctor protects `playerC`.

Expected: `DawnResult = { killed: null, saved: true }`. `playerC.isAlive` remains `true`. Mafia receives no specific notification of the block.

### 15.3 Mafia tie

Setup: 7 players. Mafia A votes for `playerB`. Mafia B votes for `playerC`. Doctor protects `playerD` (irrelevant). Detective investigates `playerE` (irrelevant).

Expected: server randomly selects between `playerB` and `playerC` for the kill. Use a deterministic RNG with seed `mafia-test-tie` to make this reproducible.

### 15.4 Vote tie

Setup: 5 alive players. Alice and Bob each receive 2 votes; Carol receives 1.

Expected: `VoteResult = { tie: true, eliminated: null, ... }`. No elimination. Game proceeds to next night.

### 15.5 City wins by last-Mafia day-vote

Setup: 4 alive — 1 Mafia (Alice) + 3 City. Day vote eliminates Alice.

Expected: `VoteResult.eliminated = { id: 'alice', name: 'Alice', role: 'mafia' }`. Win check fires: `M = 0` → `'city'` wins. Server emits `game:over { winner: 'city', ... }` and `game:phase: game_over`.

### 15.6 Mafia wins by parity

Setup: 4 alive — 2 Mafia + 2 City. Night phase: Mafia kills a City player.

Expected: `DawnResult.killed = { id, name, role: 'villager' }`. Win check: `M = 2, C = 1`. `M >= C` → `'mafia'` wins. Server emits `game:over { winner: 'mafia', ... }`.

### 15.7 Reconnection mid-night

Setup: Player X disconnects during Night 2. Reconnects 15s later, before timer expires.

Expected: server emits `player:reconnected { gameState }` to X. `gameState.phase === 'night'`, `gameState.round === 2`, `gameState.timerExpiresAt` matches the still-running timer, `gameState.myRole` populated. If X had not yet submitted a night action: they can still submit until timer expires. If X had submitted: server already has it; client shows "Vote cast" state.

---

## 16. Open Questions (block progress if unresolved)

> Cursor or Claude adds to this list. User resolves. Items get moved to the changelog with the decision.
> 
- **Q-001:** Play Again post-game — does the first presser trigger the room transition for everyone, or does each player decide individually? *(Working default: first presser triggers for all still-connected players. Players who chose Leave are dropped. Confirm before Phase 3 P3.6.)*
- **Q-002:** Host transfer in the post-game Play Again flow — earliest-joined remaining player becomes host? *(Working default: yes, per EC-34 logic.)*

---

## 17. Backend Tech Stack (planned, per Workplan.md §2)

| Layer | Choice | Notes |
| --- | --- | --- |
| Runtime | Node.js (>= 20 LTS) |  |
| Framework | Express + Socket.io |  |
| Validation | Zod | Every inbound payload validated |
| Room codes | nanoid with custom alphabet | See §3.2 |
| Storage | In-memory `Map` for MVP | Redis optional for multi-instance scaling |
| Testing | Vitest | Unit-test game engine (`engine.test.ts`, `roles.test.ts`, `night.test.ts`, `voting.test.ts`) |
| Dev | nodemon / tsx |  |
| Security | helmet, cors |  |
| Hosting | Railway / Fly.io / Render | Vercel serverless does NOT support persistent WebSockets — must be a long-running Node process |

---

## 18. Versioning

| Field | Value |
| --- | --- |
| Schema version | 1.0 |
| Last updated | 2026-05-11 |
| Owner | Frontend lead (current) → Server engineer (on join) |

**Breaking changes** to event payloads or state shapes bump the schema version. Both client and server should send a `schemaVersion` header on first connect once we cross 1.0 (post-MVP).

---

**This document is the contract. If you're building either side and you're not sure how something should behave: search this file first. If it's not in here, raise the question — don't guess.**