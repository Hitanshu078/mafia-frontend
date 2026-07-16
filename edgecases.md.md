# ⚠️ MAFIA — Edge Cases & Error Handling (MVP 1.0)

> Every edge case the engineering team must handle. Organized by game phase.
> 

---

## Lobby & Connection Edge Cases

### EC-01: Host disconnects in lobby

- **Trigger:** Host's WebSocket connection drops while in Hot Room
- **Behavior:** Wait 30 seconds for reconnection. If the host does not reconnect, transfer host privileges to the player who joined earliest. Notify all players: "Host transferred to [Name]."
- **If no players remain:** Destroy the room.

### EC-02: Player disconnects in lobby

- **Trigger:** Non-host player's connection drops in Hot Room
- **Behavior:** Show "Reconnecting..." on their player card for 30 seconds. If they don't return, remove them from the lobby. Notify remaining players.

### EC-03: Player tries to join a full room

- **Trigger:** Room has 15 players; a new player enters the code
- **Behavior:** Error message: "This room is full (15/15 players)."

### EC-04: Player tries to join a game in progress

- **Trigger:** Game has already started; a new player enters the code
- **Behavior:** Error message: "This game is already in progress. Wait for the next round."

### EC-05: Room code collision

- **Trigger:** Generated room code matches an existing active room
- **Behavior:** Regenerate code. Server must check uniqueness before issuing. With 5 alphanumeric chars (excluding ambiguous ones), the space is ~33^5 ≈ 39M combinations — collision is near-impossible with proper random generation but must be checked.

### EC-06: Host tries to start with fewer than 5 players

- **Trigger:** Host presses Start with < 5 players
- **Behavior:** Button is disabled. Display: "Need at least 5 players to start." Show how many more are needed.

### EC-07: Duplicate player names

- **Trigger:** Two players attempt to use the same display name
- **Behavior:** Second player gets an error: "That name is taken. Choose another." Auto-suggest alternatives by appending a number (e.g., "Shadow → Shadow2").

### EC-08: Player joins, then immediately closes tab

- **Trigger:** Player joins lobby, then closes browser
- **Behavior:** Same as EC-02. 30-second grace period, then removed.

### EC-09: Room code entered in wrong case

- **Trigger:** Player types lowercase code
- **Behavior:** Auto-uppercase the input. Codes are case-insensitive.

### EC-10: Host kicks a player right before game starts

- **Trigger:** Host removes a player, dropping count below 5, and had already initiated start
- **Behavior:** If countdown is active and player count drops below 5, cancel the countdown and return to Hot Room. Display: "Not enough players. Game start cancelled."

---

## Pre-Game & Role Assignment Edge Cases

### EC-11: Player disconnects during countdown

- **Trigger:** A player's connection drops during the 10-second pre-game countdown
- **Behavior:** Pause countdown. Wait 15 seconds. If player reconnects, resume. If not, remove them, recalculate if player count is still ≥ 5. If below 5, cancel and return to Hot Room.

### EC-12: Host cancels start during countdown

- **Trigger:** Host presses Cancel during 10s countdown
- **Behavior:** All players return to Hot Room. Toast: "Host cancelled game start." No roles assigned yet.

### EC-13: Player disconnects after role reveal but before Night 1

- **Trigger:** Player sees their role and disconnects
- **Behavior:** 30-second reconnection window. If they don't return: if the game can still proceed (≥ 5 alive, Mafia ≠ 0, at least 1 City), their role is removed and game starts. If removing them breaks a critical role balance, return everyone to lobby and re-deal.

### EC-14: Role assignment with exact minimum players (5)

- **Trigger:** 5 players start the game
- **Behavior:** Assign exactly: 1 Mafia, 1 Doctor, 1 Detective, 2 Villagers. This is the minimum viable game. Warn host: "With 5 players, the game is faster and Mafia has less room to hide."

---

## Night Phase Edge Cases

### EC-15: Mafia members tie on their kill vote

- **Trigger:** 2 Mafia, each votes for a different player
- **Behavior:** Random selection from the tied targets. The server decides; no Mafia member is informed of the tie.

### EC-16: All Mafia fail to vote (timer expires)

- **Trigger:** Timer ends, no Mafia votes submitted
- **Behavior:** No kill this night. Dawn announcement: "The city survived the night."

### EC-17: Doctor fails to vote (timer expires)

- **Trigger:** Doctor doesn't select a protection target before timer ends
- **Behavior:** No protection is applied. The night proceeds without a save.

### EC-18: Detective fails to vote (timer expires)

- **Trigger:** Detective doesn't select an investigation target
- **Behavior:** No investigation occurs. Detective gets no information.

### EC-19: Doctor tries to protect the same player two nights in a row

- **Trigger:** Doctor selects the same target they protected last night
- **Behavior:** Client-side: that player is greyed out / unselectable with tooltip: "You protected this player last night. Choose someone else."

### EC-20: Mafia member tries to target another Mafia

- **Trigger:** Mafia player attempts to select a Mafia ally as kill target
- **Behavior:** Only non-Mafia players are shown in the Mafia kill selection screen. This is enforced server-side. Mafia can never target their own.

### EC-21: Player disconnects during night phase

- **Trigger:** Any player loses connection during night
- **Behavior:** Their action is forfeited if not yet submitted. Game continues. If the disconnected player was Mafia and the only Mafia, and they already submitted a vote: that vote counts. If they hadn't voted: no kill. If they reconnect before dawn, restore their session.

### EC-22: Doctor is dead — night phase

- **Trigger:** Doctor was previously eliminated; night phase occurs
- **Behavior:** No Doctor action screen. Protection phase is skipped server-side. No announcement about it.

### EC-23: Detective is dead — night phase

- **Trigger:** Detective was previously eliminated
- **Behavior:** No Detective action screen. Investigation phase is skipped server-side.

---

## Day Phase Edge Cases

### EC-24: Voting tie (two or more players tied for most votes)

- **Trigger:** Day vote ends with a tie for the highest vote count
- **Behavior:** No one is eliminated. Announcement: "The city could not reach a consensus." Proceed to next Night Phase.

### EC-25: Everyone abstains from voting

- **Trigger:** No votes are cast before timer expires (including extension)
- **Behavior:** No elimination. Same as tie. Proceed to Night.

### EC-26: Only one vote cast

- **Trigger:** Only 1 player votes out of, say, 7 alive
- **Behavior:** That player has the majority (1 > 0). They are eliminated. This is technically correct but may feel unfair — however, it teaches players to participate. MVP ships with this rule.

### EC-27: Host extends discussion timer beyond 300s

- **Trigger:** Host tries to press +30s when timer total is already 300s
- **Behavior:** Button is disabled. Tooltip: "Maximum discussion time reached."

### EC-28: Player disconnects during voting

- **Trigger:** Player loses connection during vote phase
- **Behavior:** They are counted as abstained. If they had already submitted a vote, that vote stands.

### EC-29: Player disconnects during discussion

- **Trigger:** Player drops during the discussion timer
- **Behavior:** 30-second reconnection window. If they don't return: they are treated as disconnected for the rest of the round. Their status shows "Disconnected." They can still be voted out. If they reconnect, they resume as normal.

---

## Win Condition Edge Cases

### EC-30: Last Mafia eliminated at night by... nothing?

- **Note:** Mafia cannot be killed at night (only City can be killed at night via Mafia). Mafia can only be eliminated by day vote. This edge case doesn't exist.

### EC-31: Doctor saves target, resulting in Mafia win

- **Trigger:** Extremely unlikely but theoretically: Doctor saves a player, but the overall alive count already means Mafia ≥ City
- **Behavior:** Win check only occurs after night resolution. If after resolution (no one dies), Mafia ≥ City → Mafia wins. This can happen if a vote failed the previous day (no elimination) and enough City members were already killed.

### EC-32: Game should end but phase is mid-stream

- **Trigger:** Win condition is met during an action
- **Behavior:** Win conditions are ONLY checked at two points: after night resolution and after day vote resolution. Never mid-phase. This simplifies the engine.

### EC-33: Everyone disconnects

- **Trigger:** All players disconnect
- **Behavior:** Room persists for 5 minutes. If no one reconnects, room is destroyed. No winner.

### EC-34: Host disconnects during active game

- **Trigger:** Host loses connection mid-game
- **Behavior:** Host privileges transfer to the next-earliest-joined living player. If the host reconnects, they do NOT regain host privileges (to avoid confusion). New host gets a notification.

### EC-35: Only 2 players remain (1 Mafia, 1 City)

- **Trigger:** After an elimination, only 2 players are alive
- **Behavior:** Mafia wins immediately (1 ≥ 1). No further phases are played.

### EC-36: Game stalls — no kills for 3+ consecutive rounds

- **Trigger:** Night kill blocked by Doctor (or Mafia fails to vote) for 3 consecutive nights, and day votes result in ties for 3 consecutive days
- **Behavior:** MVP does not include a stalemate breaker. The game continues indefinitely. Consider adding a "Force Vote" mechanic or a maximum round limit in v2.

---

## Browser & Device Edge Cases

### EC-37: Player refreshes the page mid-game

- **Trigger:** Player hits refresh or navigates away and returns
- **Behavior:** Session token (stored in localStorage/cookie) reconnects them to their active game. They see the current phase screen. If they had already submitted a night action, they see the "waiting" state. If they hadn't, they can still submit if the timer hasn't expired.

### EC-38: Player opens the game in multiple tabs

- **Trigger:** Same player opens the game URL in two browser tabs
- **Behavior:** Only the most recently opened tab is active. The older tab shows: "This game is active in another tab." Enforced via WebSocket — only one socket connection per session token.

### EC-39: Player's phone screen locks during game

- **Trigger:** Screen lock activates during night or voting phase
- **Behavior:** WebSocket may disconnect. On unlock, the app attempts to reconnect and restore state. If the timer for their action has expired, their action is forfeited.

### EC-40: Extremely slow network

- **Trigger:** Player has high-latency or intermittent connection
- **Behavior:** Optimistic UI updates with server confirmation. If a vote/action is submitted but server doesn't confirm within 5 seconds, show "Retrying..." and retry. If no confirmation after 15 seconds, mark as failed and explain.

---

## Miscellaneous Edge Cases

### EC-41: Room code expiration

- **Trigger:** Lobby is created but game never starts
- **Behavior:** Rooms with no activity for 15 minutes are automatically destroyed. All players in the lobby see: "Room expired due to inactivity."

### EC-42: QR code scan fails

- **Trigger:** Player's camera can't read the QR code (lighting, old phone, etc.)
- **Behavior:** Always show the text code alongside the QR. The QR is a convenience, not the only entry method.

### EC-43: Player's name contains offensive content

- **Trigger:** Player enters a profane or offensive name
- **Behavior:** MVP does not include a profanity filter (it's a friends-only party game). If this becomes an issue post-launch, add a basic filter in v1.1. Host can kick players with inappropriate names.

### EC-44: Browser does not support WebSocket

- **Trigger:** Very old browser or restricted network
- **Behavior:** Show a compatibility warning on the landing page: "Your browser may not support real-time gameplay. Please use a modern browser (Chrome, Safari, Firefox, Edge)."

### EC-45: Two games start simultaneously with overlapping players

- **Trigger:** A player is somehow in two rooms
- **Behavior:** A player can only be in one active room at a time. Joining a new room removes them from any previous room. Server enforces via session token.