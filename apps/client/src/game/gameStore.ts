import { create } from 'zustand';
import type {
  ServerEvents,
  Player,
  RoomSettings,
  Phase,
  Role,
  DawnResult,
  VoteResult,
  DetectiveEntry,
  GameOverPayload
} from '@mafia/types';

const SESSION_KEY = 'mafia-session';

interface SessionBlob {
  sessionToken: string | null;
  playerId: string | null;
  lastRoomCode: string | null;
  playerName: string | null;
  avatarId: number | null;
}

function readSession(): SessionBlob {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) throw new Error('no session');
    const parsed = JSON.parse(raw);
    return {
      sessionToken: parsed.sessionToken ?? null,
      playerId: parsed.playerId ?? null,
      lastRoomCode: parsed.lastRoomCode ?? null,
      playerName: parsed.playerName ?? null,
      avatarId: parsed.avatarId ?? null,
    };
  } catch {
    return { sessionToken: null, playerId: null, lastRoomCode: null, playerName: null, avatarId: null };
  }
}

function writeSession(blob: SessionBlob): void {
  localStorage.setItem(SESSION_KEY, JSON.stringify(blob));
}

function clearSession(): void {
  localStorage.removeItem(SESSION_KEY);
}

interface GameState {
  // Room state
  roomCode: string | null;
  sessionToken: string | null;
  myPlayerId: string | null;
  players: Player[];
  settings: RoomSettings | null;

  // Returning-session info (survives a refresh, used by the Landing "rejoin" banner)
  lastRoomCode: string | null;
  lastPlayerName: string | null;

  // Game state
  phase: Phase;
  round: number;
  timerExpiresAt: number | null;
  myRole?: Role;
  myAllies?: { id: string; name: string }[];
  doctorLastProtected?: string | null;

  // Transient / phase-specific states
  countdownSeconds: number | null;
  dawnResult: DawnResult | null;
  detectiveResult: DetectiveEntry | null;
  voteCount: { votesIn: number; totalVoters: number } | null;
  voteResult: VoteResult | null;
  gameOverPayload: GameOverPayload | null;
  nightAckResult: boolean | null;
  lastError: ServerEvents['room:error'] | null;

  // Local timer
  localTimeMs: number;

  // Actions
  applyRoomCreated: (payload: ServerEvents['room:created']) => void;
  applyRoomJoined: (payload: ServerEvents['room:joined']) => void;
  applyRoomUpdated: (payload: ServerEvents['room:updated']) => void;
  applyRoomError: (payload: ServerEvents['room:error']) => void;
  applyRoomKicked: () => void;
  applyRoomHostTransferred: (payload: ServerEvents['room:host_transferred']) => void;
  applyRoomExpired: () => void;
  applyGameCountdown: (payload: ServerEvents['game:countdown']) => void;
  applyGameCancelled: () => void;
  applyGameRole: (payload: ServerEvents['game:role']) => void;
  applyGamePhase: (payload: ServerEvents['game:phase']) => void;
  applyGameNightAck: (payload: ServerEvents['game:night_ack']) => void;
  applyDawnResult: (payload: ServerEvents['game:dawn']) => void;
  applyGameDetectiveResult: (payload: ServerEvents['game:detective_result']) => void;
  applyGameVoteCount: (payload: ServerEvents['game:vote_count']) => void;
  applyGameVoteExtension: (payload: ServerEvents['game:vote_extension']) => void;
  applyGameVoteResults: (payload: ServerEvents['game:vote_results']) => void;
  applyGameOver: (payload: ServerEvents['game:over']) => void;
  applyPlayerReconnected: (payload: ServerEvents['player:reconnected']) => void;
  clearNightAck: () => void;
  clearError: () => void;
  forgetSession: () => void;

  // Tick
  tickLocalTime: () => void;
}

const initialSession = readSession();

export const useGameStore = create<GameState>((set) => ({
  roomCode: null,
  sessionToken: initialSession.sessionToken,
  myPlayerId: initialSession.playerId,
  players: [],
  settings: null,

  lastRoomCode: initialSession.lastRoomCode,
  lastPlayerName: initialSession.playerName,

  phase: 'lobby',
  round: 0,
  timerExpiresAt: null,

  countdownSeconds: null,
  dawnResult: null,
  detectiveResult: null,
  voteCount: null,
  voteResult: null,
  gameOverPayload: null,
  nightAckResult: null,
  lastError: null,

  localTimeMs: Date.now(),

  applyRoomCreated: (payload) => {
    writeSession({
      sessionToken: payload.sessionToken,
      playerId: payload.player.id,
      lastRoomCode: payload.code,
      playerName: payload.player.name,
      avatarId: payload.player.avatarId,
    });
    set({
      roomCode: payload.code,
      sessionToken: payload.sessionToken,
      myPlayerId: payload.player.id,
      lastRoomCode: payload.code,
      lastPlayerName: payload.player.name,
      players: [payload.player],
      phase: 'lobby',
      round: 0
    });
  },

  applyRoomJoined: (payload) => {
    writeSession({
      sessionToken: payload.sessionToken,
      playerId: payload.player.id,
      lastRoomCode: payload.code,
      playerName: payload.player.name,
      avatarId: payload.player.avatarId,
    });
    set({
      roomCode: payload.code,
      sessionToken: payload.sessionToken,
      myPlayerId: payload.player.id,
      lastRoomCode: payload.code,
      lastPlayerName: payload.player.name,
      players: payload.players,
      settings: payload.settings,
      phase: 'lobby',
      round: 0
    });
  },

  applyRoomUpdated: (payload) => set({
    players: payload.players,
    settings: payload.settings
  }),

  applyRoomError: (payload) => set({ lastError: payload }),

  clearError: () => set({ lastError: null }),

  applyRoomKicked: () => {
    clearSession();
    set({
      roomCode: null,
      sessionToken: null,
      myPlayerId: null,
      lastRoomCode: null,
      lastPlayerName: null,
      players: [],
      settings: null,
      phase: 'lobby'
    });
  },

  applyRoomHostTransferred: (payload) => set((state) => ({
    players: state.players.map(p =>
      p.id === payload.newHostId ? { ...p, isHost: true } : { ...p, isHost: false }
    )
  })),

  applyRoomExpired: () => {
    clearSession();
    set({
      roomCode: null,
      sessionToken: null,
      myPlayerId: null,
      lastRoomCode: null,
      lastPlayerName: null,
      players: [],
      settings: null,
      phase: 'lobby'
    });
  },

  applyGameCountdown: (payload) => set({
    countdownSeconds: payload.seconds,
    timerExpiresAt: payload.expiresAt
  }),

  applyGameCancelled: () => set({
    phase: 'lobby',
    countdownSeconds: null,
    timerExpiresAt: null
  }),

  applyGameRole: (payload) => set({
    myRole: payload.role,
    myAllies: payload.allies
  }),

  applyGamePhase: (payload) => set({
    phase: payload.phase,
    round: payload.round,
    timerExpiresAt: payload.timerExpiresAt,
    // Clear transient states that might linger from the previous phase
    countdownSeconds: null,
    dawnResult: null,
    detectiveResult: null,
    voteCount: null,
    voteResult: null,
    nightAckResult: null,
    ...(payload.phase === 'lobby' ? { gameOverPayload: null, myRole: undefined, myAllies: undefined } : {})
  }),

  applyGameNightAck: (payload) => set({
    nightAckResult: payload.success
  }),

  clearNightAck: () => set({ nightAckResult: null }),

  applyDawnResult: (payload) => set({
    dawnResult: payload
  }),

  applyGameDetectiveResult: (payload) => set({
    detectiveResult: payload
  }),

  applyGameVoteCount: (payload) => set({
    voteCount: payload
  }),

  applyGameVoteExtension: (payload) => set({
    timerExpiresAt: payload.newExpiresAt
  }),

  applyGameVoteResults: (payload) => set({
    voteResult: payload
  }),

  applyGameOver: (payload) => set({
    gameOverPayload: payload
  }),

  applyPlayerReconnected: (payload) => {
    const session = readSession();
    set({
      roomCode: session.lastRoomCode,
      phase: payload.gameState.phase,
      round: payload.gameState.round,
      timerExpiresAt: payload.gameState.timerExpiresAt,
      players: payload.gameState.players,
      settings: payload.gameState.settings,
      myPlayerId: session.playerId,
      myRole: payload.gameState.myRole,
      myAllies: payload.gameState.myAllies,
      doctorLastProtected: payload.gameState.doctorLastProtected
    });
  },

  forgetSession: () => {
    clearSession();
    set({
      roomCode: null,
      sessionToken: null,
      myPlayerId: null,
      lastRoomCode: null,
      lastPlayerName: null,
      players: [],
      settings: null,
      phase: 'lobby'
    });
  },

  tickLocalTime: () => set({
    localTimeMs: Date.now()
  })
}));

// Setup the 100ms ticker globally
setInterval(() => {
  useGameStore.getState().tickLocalTime();
}, 100);
