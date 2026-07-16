# Frontend → Backend: 6 questions before I start wiring

Hey — starting the real frontend build now. Design's done, stack is settled
(React + Tailwind + Framer Motion + socket.io-client + Zustand).

I've read `Sourceoftruth.md` end to end and I'm building against that contract, so
this isn't a "explain the whole system" ask. Six specific things, roughly in order
of how blocked I am:

---

**1. Server URL + how do I connect?**
Whatever host/port you're on, and anything the handshake needs (CORS origin,
auth header, namespace). I can't run anything locally until I have this.

**2. Is the shared types package real yet — can I import from it?**
`layout.md` calls this non-negotiable and I agree. I specifically want to import
the constants rather than retype them:

- `ROOM_CODE_LENGTH` (5)
- `ROOM_CODE_ALPHABET`
- `VOTE_TIMER_OPTIONS` / `NIGHT_TIMER_OPTIONS` / `DISCUSSION_TIMER_OPTIONS`
- the `Phase` union
- `DawnResult`, `VoteResult`, `RoomSettings`, `Player`

Reason I care: our mockups already drifted from the spec (they show a 4-char room
code and a 1:45 vote timer). If I import your constants, that class of bug becomes
impossible instead of something we catch in review. If the package doesn't exist,
can you publish it as `packages/types` even half-finished? I'll build against it.

**3. After you emit `game:dawn`, how long until `game:phase: discussion`?**
Not asking you to change anything — just tell me what it does today. Back-to-back
in the same tick? A setTimeout? The state machine in `Sourceoftruth.md §6.1` shows
DAWN with no timer, so I'm assuming instant.

Context: the design has a 3-second murder reveal. I'm handling that pacing entirely
client-side — server stays authoritative, I just stage the animation and let the
absolute `timerExpiresAt` keep everyone honest. So I don't need a delay from you.
I only need to know what you actually send so my staging doesn't fight you.

**4. Can you paste me an event log from one real full game?**
Start to finish, 5+ players, including a kill, a save, and a vote. Raw JSON is
perfect. This is the single most useful thing you can give me — it shows what the
server *actually* emits vs what the spec says, and those always drift a little.
I'd rather find that now than at integration.

**5. `sessionToken` — when do I get it, and what do I do with it?**
Which event carries it, whether it changes on reconnect, and how long it stays
valid. `Sourceoftruth.md` mentions a 30s grace window — I want to make sure my
reconnect path matches what you actually enforce.

**6. Is `roleRevealOnDeath` implemented, and what do you send when it's off?**
Per spec the `role` field is just omitted from `DawnResult.killed` and
`VoteResult.eliminated`. Confirming it's omitted rather than `null`/`"hidden"`,
since it changes what my death screen renders.

---

Nothing else is blocking me — I can build the whole UI layer, tokens, and animation
staging without touching the network. Just need 1 and 2 to start integrating.

Thanks 🙏
