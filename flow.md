# 🗺️ MAFIA — User Flows & Information Architecture (MVP 1.0)

---

## Part 1: User Flows

### Flow 1 — Host Creates & Starts a Game

```
Landing Page
  │
  ├─ Tap "Create Game"
  │
  ▼
Name Entry Screen
  │  • Type or tap a random name suggestion
  │  • Avatar auto-assigned
  │  • Tap "Enter Lobby"
  │
  ▼
Hot Room (Lobby)
  │  • See room code + QR button
  │  • Watch players join in real time
  │  • Open Settings (optional)
  │  • Wait until ≥ 5 players
  │  • Tap "Start Game"
  │
  ▼
Pre-Game Countdown (10s)
  │  • Can cancel (returns to Hot Room)
  │  • Flash card tips rotate
  │
  ▼
"Welcome to the City" (2s)
  │
  ▼
"Hide Your Phone" Warning (5s)
  │
  ▼
Role Reveal Card
  │  • See role + description
  │  • If Mafia: see allies
  │  • Tap "I understand my role"
  │
  ▼
Night Phase → [See Flow 4]
```

---

### Flow 2 — Player Joins a Game

```
Landing Page
  │
  ├─ Tap "Join Game"
  │
  ▼
Code Entry Screen
  │  • Type 5-char code OR scan QR
  │  • Validation check (room exists, not full, not started)
  │
  ├─ Error? → Show message, stay on screen
  │
  ▼
Name Entry Screen
  │  • Same as host flow
  │  • Name uniqueness check against lobby
  │
  ▼
Hot Room (Lobby)
  │  • See other players
  │  • Wait for host to start
  │  • No settings access, no start button
  │
  ▼
Pre-Game Countdown → Role Reveal → Night Phase
  (same as host from this point)
```

---

### Flow 3 — Host Configures Settings

```
Hot Room
  │
  ├─ Tap Settings gear (host only)
  │
  ▼
Settings Drawer (overlay)
  │  • Discussion Timer: dropdown
  │  • Vote Timer: dropdown
  │  • Night Phase Timer: dropdown
  │  • Role Reveal on Death: toggle
  │  • Allow Host Extension: toggle
  │  • Sound Effects: toggle
  │  • Changes save instantly
  │
  ├─ Tap outside drawer or "Done"
  │
  ▼
Hot Room (settings applied)
```

---

### Flow 4 — Night Phase (per role)

```
Night Phase Screen
  │
  ├─ MAFIA sees: list of City players
  │    • Tap to select kill target
  │    • Confirm → "Vote cast"
  │    • Wait for timer
  │
  ├─ DOCTOR sees: list of all living players
  │    • Previously protected player greyed out
  │    • Tap to select → Confirm
  │    • Wait for timer
  │
  ├─ DETECTIVE sees: list of non-Detective players
  │    • Tap to investigate
  │    • Card flip animation → MAFIA or INNOCENT
  │    • Wait for timer
  │
  ├─ VILLAGER sees: waiting screen
  │    • Ambient animation
  │    • Wait for timer
  │
  ▼
Dawn Resolution → [See Flow 5]
```

---

### Flow 5 — Dawn Results

```
"The City Awakens" transition (3s)
  │
  ├─ Someone killed?
  │    ├─ YES → Murder animation + SFX
  │    │         "[Name] was found dead"
  │    │         (+ role reveal if setting ON)
  │    │         Killed player → Spectator Mode
  │    │
  │    └─ NO → Sunrise / saved animation
  │              "The city survived the night"
  │
  ├─ Win condition check
  │    ├─ City wins → [See Flow 8]
  │    ├─ Mafia wins → [See Flow 8]
  │    └─ Game continues ↓
  │
  ▼
Day Phase: Discussion → [See Flow 6]
```

---

### Flow 6 — Day Phase: Discussion & Voting

```
Discussion Screen
  │  • Timer counting down (default 150s)
  │  • Living players shown as avatars
  │  • Dead players greyed out
  │  • Host: "+30s" extension button
  │  • Timer hits 0
  │
  ▼
Voting Screen
  │  • "Vote to Eliminate" header
  │  • Grid of living players (except self)
  │  • Tap to vote → confirm dialog
  │  • Vote locked after confirmation
  │  • Live counter: "X/Y votes cast"
  │  • Timer (default 10s, +5s auto-extension if needed)
  │
  ▼
Vote Results Screen
  │  • Dramatic reveal animation
  │  • Vote tally shown per player
  │
  ├─ Clear winner?
  │    ├─ YES → "[Name] eliminated"
  │    │         (+ role reveal if setting ON)
  │    │         Eliminated → Spectator
  │    │
  │    └─ TIE or ALL ABSTAIN → "No consensus"
  │
  ├─ Win condition check
  │    ├─ City wins → [See Flow 8]
  │    ├─ Mafia wins → [See Flow 8]
  │    └─ Game continues ↓
  │
  ▼
Night Phase → [See Flow 4] (next round)
```

---

### Flow 7 — Spectator Experience

```
Player Eliminated (night or day)
  │
  ▼
"You have been eliminated" screen
  │  • "You are now a spectator"
  │  • Can see all players' roles
  │  • Follows all game phases as observer
  │  • No voting, no actions
  │
  ▼
Game End → [See Flow 8]
```

---

### Flow 8 — Game Over & Replay

```
Win Condition Met
  │
  ▼
End Screen
  │  ├─ CITY WINS → fireworks + gold text
  │  └─ MAFIA WINS → chaos + red text
  │
  ▼
Post-Game Summary
  │  • Leaderboard (winners highlighted)
  │  • Full role reveal table
  │  • Round count
  │  • "Thanks for playing Mafia"
  │
  ├─ "Play Again" → Hot Room (same room code, settings preserved)
  └─ "Leave Game" → Landing Page
```

---

### Flow 9 — Reconnection

```
Player disconnects (any phase)
  │
  ▼
30-second reconnection window
  │
  ├─ Reconnects within window?
  │    ├─ YES → Restore session, show current phase screen
  │    │         If night action timer still running → can still act
  │    │         If timer expired → action forfeited
  │    │
  │    └─ NO → Player removed from game
  │              If in lobby → removed from room
  │              If in game → treated as disconnected
  │                  If was host → host transferred
  │                  If was critical (only Mafia) → check if game can continue
```

---

## Part 2: Information Architecture

### Site Map

```
MAFIA Web App
│
├── / (Landing Page)
│   ├── "Create Game" → /create
│   ├── "Join Game" → /join
│   └── "How to Play" → /rules (static page)
│
├── /create
│   └── Name Entry → redirects to /room/[CODE]
│
├── /join
│   └── Code Entry → Name Entry → redirects to /room/[CODE]
│
├── /room/[CODE] (Hot Room)
│   ├── Player Grid
│   ├── Settings Drawer (host)
│   ├── Kick Player (host)
│   └── Start Game → /game/[CODE]
│
├── /game/[CODE] (Active Game — single route, phases are state-driven)
│   ├── State: PRE_GAME_COUNTDOWN
│   ├── State: ROLE_REVEAL
│   ├── State: NIGHT_PHASE
│   │   ├── Sub-state: MAFIA_ACTION
│   │   ├── Sub-state: DOCTOR_ACTION
│   │   ├── Sub-state: DETECTIVE_ACTION
│   │   └── Sub-state: VILLAGER_WAIT
│   ├── State: DAWN_RESULTS
│   ├── State: DAY_DISCUSSION
│   ├── State: DAY_VOTING
│   ├── State: VOTE_RESULTS
│   ├── State: GAME_OVER
│   └── State: SPECTATOR (overlay on all above)
│
├── /rules (How to Play — static)
│   ├── Roles & Abilities
│   ├── Round Structure
│   ├── Win Conditions
│   └── Tips & Strategy
│
└── 404 Page
    └── "Lost in the city? Go home." → /
```

---

### Data Model (Conceptual)

**Room**

```
{
  code: string (5-char),
  hostPlayerId: string,
  status: "lobby" | "in_game" | "finished",
  settings: {
    discussionTimer: number,
    voteTimer: number,
    nightTimer: number,
    roleRevealOnDeath: boolean,
    allowHostExtension: boolean,
    soundEffects: boolean
  },
  createdAt: timestamp,
  lastActivity: timestamp
}
```

**Player**

```
{
  id: string (session token),
  roomCode: string,
  name: string,
  avatarId: number (1-15),
  role: null | "villager" | "mafia" | "doctor" | "detective",
  isAlive: boolean,
  isHost: boolean,
  isConnected: boolean,
  joinedAt: timestamp
}
```

**Game State**

```
{
  roomCode: string,
  round: number,
  phase: "night" | "dawn" | "discussion" | "voting" | "vote_results" | "game_over",
  nightActions: {
    mafiaVotes: { [mafiaPlayerId]: targetPlayerId },
    doctorProtection: playerId | null,
    detectiveInvestigation: playerId | null,
    lastDoctorProtection: playerId | null  // for consecutive protection rule
  },
  dayVotes: { [voterId]: targetPlayerId },
  eliminationLog: [
    { round: number, phase: "night" | "day", playerId: string, role: string }
  ],
  winner: null | "city" | "mafia",
  timerExpiresAt: timestamp
}
```

---

### State Machine — Game Phases

```
LOBBY
  │ [host starts, ≥5 players]
  ▼
PRE_GAME_COUNTDOWN
  │ [10s timer]
  │ [host can cancel → LOBBY]
  ▼
ROLE_REVEAL
  │ [all players acknowledge]
  ▼
NIGHT_PHASE ◄────────────────────────────┐
  │ [timer expires or all actions in]    │
  ▼                                      │
DAWN_RESULTS                             │
  │ [resolve kills, saves, investigations]│
  │                                      │
  ├─ Win condition met → GAME_OVER       │
  │                                      │
  ▼                                      │
DAY_DISCUSSION                           │
  │ [timer expires]                      │
  ▼                                      │
DAY_VOTING                               │
  │ [timer expires or all votes in]      │
  ▼                                      │
VOTE_RESULTS                             │
  │                                      │
  ├─ Win condition met → GAME_OVER       │
  │                                      │
  └─ Game continues ─────────────────────┘

GAME_OVER
  │
  ├─ "Play Again" → LOBBY (same room)
  └─ "Leave" → EXIT
```

---

### Real-Time Event Architecture

**Client → Server events:**

```
join_room          { code, playerName }
leave_room         { }
update_settings    { settings }          // host only
kick_player        { targetPlayerId }    // host only
start_game         { }                   // host only
cancel_start       { }                   // host only
submit_night_action { action, targetId }
submit_vote        { targetPlayerId }
extend_timer       { }                   // host only, discussion phase
acknowledge_role   { }
play_again         { }
```

**Server → Client events:**

```
room_updated       { players, settings, hostId }
player_joined      { player }
player_left        { playerId }
player_kicked      { playerId }
host_transferred   { newHostId }
game_starting      { countdown }
start_cancelled    { }
role_assigned      { role, allies? }
phase_changed      { phase, round, timerExpiresAt }
night_action_ack   { success }
dawn_results       { killed?, savedByDoctor?, investigation? }
discussion_started { timerExpiresAt }
timer_extended     { newExpiresAt }
voting_started     { timerExpiresAt, candidates }
vote_count_update  { votesIn, totalVoters }
vote_extension     { newExpiresAt }
vote_results       { tally, eliminated?, role? }
game_over          { winner, allRoles, leaderboard }
reconnected        { currentState }
error              { message }
```

---

### Screen Inventory (for Design)

| # | Screen Name | Accessed By | Key Elements |
| --- | --- | --- | --- |
| 1 | Landing Page | Everyone | Title, Create/Join CTAs, How to Play |
| 2 | Name Entry | Creator & Joiner | Input field, random suggestions, avatar preview |
| 3 | Code Entry | Joiner only | 5-char input, QR scan button, error states |
| 4 | Hot Room | All players | Player grid, code display, QR button, settings (host), start (host) |
| 5 | Settings Drawer | Host only | Timer configs, toggles |
| 6 | Pre-Game Countdown | All players | 10s timer, flash cards, cancel (host) |
| 7 | Welcome Transition | All players | "Welcome to the City" |
| 8 | Hide Phone Warning | All players | 5s timer, pulsing red |
| 9 | Role Reveal | All players (private) | Role card, description, allies (Mafia) |
| 10 | Night — Mafia | Mafia only | Target selection grid, confirm |
| 11 | Night — Doctor | Doctor only | Protection selection grid, confirm |
| 12 | Night — Detective | Detective only | Investigation grid, flip result |
| 13 | Night — Villager | Villagers only | Waiting screen / ambient animation |
| 14 | Dawn — Kill | All players | Murder animation, victim name, role |
| 15 | Dawn — Save | All players | Sunrise / saved animation |
| 16 | Day Discussion | All players | Timer, player grid, extend button (host) |
| 17 | Day Voting | All players | Candidate grid, vote confirm, live count |
| 18 | Vote Results | All players | Tally visualization, elimination or tie |
| 19 | Game Over — City | All players | Fireworks, winner reveal, role table |
| 20 | Game Over — Mafia | All players | Chaos animation, winner reveal, role table |
| 21 | Post-Game | All players | Leaderboard, Play Again / Leave |
| 22 | Spectator Overlay | Eliminated players | SPECTATOR badge, role visibility |
| 23 | How to Play | Everyone | Rules, roles, tips (static page) |
| 24 | Error / 404 | Everyone | Recovery message + home link |

**Total unique screens: 24**

---

### Navigation Rules

1. **No back button in-game.** Once the game starts, there is no way to navigate backward. Players can only close the tab to leave.
2. **Lobby is re-enterable.** If a player closes the tab and reopens the URL with the room code, they rejoin the lobby (if the room still exists and the game hasn't started).
3. **In-game reconnection** restores the current phase view. Players cannot see past phases they missed.
4. **Deep links:** `/room/[CODE]` works as a shareable join link. If the room exists, it goes to code entry pre-filled. If not, it shows "Room not found."
5. **No browser history pollution.** Use `replaceState` instead of `pushState` for in-game phase transitions so the back button doesn't cycle through game phases.