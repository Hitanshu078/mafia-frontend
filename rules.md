# 🎴 MAFIA — Game Rules (MVP 1.0)

> This document defines the canonical rules that the game engine must enforce. Every rule here translates directly to code logic.
> 

---

## 1. Objective

**City team (Villagers + Doctor + Detective):** Identify and eliminate all Mafia members through daytime voting.

**Mafia team:** Eliminate enough City players so that Mafia members equal or outnumber the remaining City members.

---

## 2. Roles

### Villager

- **Team:** City
- **Night action:** None (wait screen)
- **Ability:** Vote during the day
- **Win condition:** All Mafia eliminated

### Mafia

- **Team:** Mafia
- **Night action:** Vote to kill one non-Mafia player
- **Ability:** Vote during the day (as cover), coordinate kill at night
- **Special:** Knows the identity of all other Mafia members from role reveal onward
- **Win condition:** Mafia count ≥ remaining City count

### Doctor

- **Team:** City
- **Night action:** Choose one living player to protect from being killed that night
- **Restriction:** Cannot protect the same player on consecutive nights (including self)
- **Ability:** Vote during the day
- **Win condition:** All Mafia eliminated

### Detective

- **Team:** City
- **Night action:** Choose one living player to investigate → learns whether they are Mafia or City
- **Ability:** Vote during the day. Possesses private knowledge from investigations.
- **Win condition:** All Mafia eliminated

---

## 3. Game Setup

1. Host creates a room. Players join via code or QR.
2. Minimum 5 players required to start. Maximum 15.
3. Host configures settings (timers, role reveal on death).
4. Host presses Start. 10-second countdown begins.
5. Roles are assigned randomly by the server using the distribution table (see PRD).
6. Each player privately sees their role on their own screen.
7. If a player is Mafia and there are multiple Mafia, they also see the names of their Mafia allies.

---

## 4. Round Structure

Each round consists of one Night Phase followed by one Day Phase. The game begins with Night 1.

```
Night 1 → Dawn Results → Day 1 (Discussion → Voting → Results) → Night 2 → ...
```

### Night Phase

- Duration: configurable timer (default 10s)
- All actions are simultaneous and secret
- Mafia collectively choose a kill target (majority vote among Mafia)
- Doctor chooses a player to protect
- Detective chooses a player to investigate
- Villagers wait
- If a player does not submit an action before the timer expires, their action is forfeited for that night

### Dawn (Night Resolution)

- The server resolves all night actions in this order:
    1. **Doctor's protection is applied** to the chosen player
    2. **Mafia's kill is attempted** on the chosen target
    3. **If the kill target matches the Doctor's protection target**, the kill fails — no one dies
    4. **If the kill target is unprotected**, that player is eliminated
    5. **Detective's investigation result** is delivered privately to the Detective
- Win condition is checked after resolution
- Results are announced to all players

### Day Phase: Discussion

- Duration: configurable timer (default 150s)
- Players discuss in real life (no in-app chat)
- Host can extend timer by 30 seconds (up to max 300s total)
- Eliminated players are visible as greyed out (spectators)

### Day Phase: Voting

- Duration: configurable timer (default 10s)
- Each living player may vote to eliminate one other living player
- Players cannot vote for themselves
- Players may abstain (by not voting before the timer expires)
- If any player has not voted when the timer would expire, an automatic 5-second extension is granted (once per vote round)
- Votes are locked once submitted — no changing

### Vote Resolution

- The player with the most votes is eliminated
- **Tie rule:** If two or more players tie for the most votes, NO ONE is eliminated
- **Full abstention:** If no votes are cast at all, no one is eliminated
- Win condition is checked after resolution

---

## 5. Win Conditions

The game ends immediately when either condition is met, checked after every elimination (night kill or day vote):

| Condition | Winner |
| --- | --- |
| All Mafia members have been eliminated | **City wins** |
| Living Mafia count ≥ living City count | **Mafia wins** |

**Examples:**

- 3 players alive: 1 Mafia, 2 City → game continues
- 3 players alive: 1 Mafia, 1 City, 1 Doctor → Mafia wins (1 ≥ 2 is false, but 1 Mafia vs 2 City, game continues) — correction: Mafia wins when Mafia ≥ City. So 1 Mafia vs 2 City → game continues. 2 Mafia vs 2 City → Mafia wins.
- 2 players alive: 1 Mafia, 1 City → Mafia wins (1 ≥ 1 is true)

**Win check timing:**

- After every night kill resolution
- After every day vote resolution
- Never mid-phase

---

## 6. Elimination & Spectators

- Eliminated players (by night kill or day vote) immediately become spectators
- Spectators can see all game screens and all living players' roles
- Spectators cannot vote, take night actions, or interact with the game
- Spectators remain in the room until the game ends

---

## 7. Special Scenario Rules

### What if the Doctor is killed?

- No protection is available for subsequent nights. Game continues normally.

### What if the Detective is killed?

- No investigations are available for subsequent nights. Game continues. Any information the Detective previously gathered is lost with them (unless they shared it verbally during day discussion).

### What if all Mafia fail to vote at night?

- No kill occurs. The dawn announcement is "No one was killed."

### What if the Doctor protects themselves?

- Allowed, but they cannot protect themselves on the very next night (consecutive protection rule).

### What if the Doctor protects the Mafia's target?

- The kill is blocked. No one dies. Dawn announcement: "No one was killed." The Mafia are NOT told their kill was blocked specifically by the Doctor.

### What if the Detective investigates the Doctor?

- Result: "Innocent" (City team). The Detective only distinguishes Mafia vs not-Mafia.

### First night — can the Doctor self-protect?

- Yes. The consecutive rule only prevents protecting the SAME person on back-to-back nights. On Night 1, there is no previous night, so any choice is valid.

---

## 8. Timer Rules Summary

| Phase | Default | Configurable Range | Extension |
| --- | --- | --- | --- |
| Night actions | 10s | 10–30s | None |
| Discussion | 150s | 60–300s | Host can add 30s increments up to 300s total |
| Voting | 10s | 10–30s | Auto +5s if any player hasn't voted (once) |

---

## 9. Mafia Internal Voting (Night Kill Resolution)

When there are multiple Mafia members:

- Each Mafia member independently selects a kill target
- The target with the most Mafia votes is the kill target
- If there is a tie among Mafia votes, the kill target is chosen randomly from the tied options
- If only one Mafia member votes (others didn't submit), that vote determines the target
- If no Mafia member votes, no kill occurs

---

## 10. Role Reveal on Death (Setting)

- **ON (default):** When a player is eliminated (night or day), their role is shown to all players
- **OFF:** When a player is eliminated, only "Player X has been eliminated" is shown. Roles are hidden until game over.

This setting significantly changes strategy. With reveal OFF, the City has less information, making it harder. Recommended for experienced groups.