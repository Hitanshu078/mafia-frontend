// Mirrors Sourceoftruth.md exactly. Never add a field the server does not send.
// INTERIM — authored from Sourceoftruth.md pending the backend team's canonical package. When theirs lands, DELETE this and import from it. Do not let the two coexist.

import { z } from 'zod';

export const ROOM_CODE_LENGTH = 5;
export const ROOM_CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const NAME_MIN_LENGTH = 1;
export const NAME_MAX_LENGTH = 12;
export const NAME_PATTERN = /^[A-Za-z0-9 ]+$/;
export const AVATAR_MIN_ID = 1;
export const AVATAR_MAX_ID = 15;
export const MIN_PLAYERS = 5;
export const MAX_PLAYERS = 15;

export const DEFAULT_DISCUSSION_TIMER = 150;
export const DISCUSSION_TIMER_OPTIONS = [60, 120, 150, 180, 240, 300];
export const DEFAULT_VOTE_TIMER = 10;
export const VOTE_TIMER_OPTIONS = [10, 15, 20, 30];
export const DEFAULT_NIGHT_TIMER = 10;
export const NIGHT_TIMER_OPTIONS = [10, 15, 20, 30];

export const RoleSchema = z.enum(['villager', 'mafia', 'doctor', 'detective']);
export type Role = z.infer<typeof RoleSchema>;

export const PhaseSchema = z.enum([
  'lobby',
  'countdown',
  'role_reveal',
  'night',
  'dawn',
  'discussion',
  'voting',
  'vote_results',
  'game_over'
]);
export type Phase = z.infer<typeof PhaseSchema>;

export const WinnerSchema = z.enum(['city', 'mafia']);
export type Winner = z.infer<typeof WinnerSchema>;

export const ConnectionStatusSchema = z.enum(['connecting', 'connected', 'disconnected', 'reconnecting']);
export type ConnectionStatus = z.infer<typeof ConnectionStatusSchema>;

export const ErrorCodeSchema = z.enum([
  'not_found',
  'full',
  'in_progress',
  'duplicate_name',
  'rate_limit',
  'invalid_action',
  'not_host',
  'not_alive',
  'generic'
]);
export type ErrorCode = z.infer<typeof ErrorCodeSchema>;

export const PlayerSchema = z.object({
  id: z.string(),
  name: z.string(),
  avatarId: z.number(),
  isAlive: z.boolean(),
  isHost: z.boolean(),
  isConnected: z.boolean(),
  role: RoleSchema.optional()
});
export type Player = z.infer<typeof PlayerSchema>;

export const RoomSettingsSchema = z.object({
  discussionTimer: z.number(),
  voteTimer: z.number(),
  nightTimer: z.number(),
  roleRevealOnDeath: z.boolean(),
  allowHostExtension: z.boolean(),
  soundEffects: z.boolean()
});
export type RoomSettings = z.infer<typeof RoomSettingsSchema>;

export const DawnResultSchema = z.object({
  killed: z.object({ id: z.string(), name: z.string(), role: RoleSchema.optional() }).nullable(),
  saved: z.boolean()
});
export type DawnResult = z.infer<typeof DawnResultSchema>;

export const VoteResultSchema = z.object({
  tally: z.record(z.string(), z.array(z.string())),
  eliminated: z.object({ id: z.string(), name: z.string(), role: RoleSchema.optional() }).nullable(),
  tie: z.boolean(),
  allAbstained: z.boolean()
});
export type VoteResult = z.infer<typeof VoteResultSchema>;

export const GameStateSchema = z.object({
  phase: PhaseSchema,
  round: z.number(),
  timerExpiresAt: z.number().nullable(),
  players: z.array(PlayerSchema),
  settings: RoomSettingsSchema,
  myRole: RoleSchema.optional(),
  myAllies: z.array(z.object({ id: z.string(), name: z.string() })).optional(),
  doctorLastProtected: z.string().nullable().optional()
});
export type GameState = z.infer<typeof GameStateSchema>;

export const GameOverPayloadSchema = z.object({
  winner: WinnerSchema,
  roles: z.record(z.string(), RoleSchema),
  leaderboard: z.array(z.string()),
  rounds: z.number()
});
export type GameOverPayload = z.infer<typeof GameOverPayloadSchema>;

export const DetectiveEntrySchema = z.object({
  round: z.number(),
  targetId: z.string(),
  targetName: z.string(),
  isMafia: z.boolean()
});
export type DetectiveEntry = z.infer<typeof DetectiveEntrySchema>;

// Server -> Client Payloads
export const ServerEventsSchema = {
  'room:created': z.object({
    code: z.string(),
    player: PlayerSchema,
    sessionToken: z.string()
  }),
  'room:joined': z.object({
    code: z.string(),
    player: PlayerSchema,
    sessionToken: z.string(),
    players: z.array(PlayerSchema),
    settings: RoomSettingsSchema
  }),
  'room:updated': z.object({
    players: z.array(PlayerSchema),
    settings: RoomSettingsSchema
  }),
  'room:error': z.object({
    code: ErrorCodeSchema,
    message: z.string(),
    suggestedName: z.string().optional()
  }),
  'room:kicked': z.any(),
  'room:host_transferred': z.object({
    newHostId: z.string(),
    newHostName: z.string()
  }),
  'room:expired': z.any(),
  'game:countdown': z.object({
    seconds: z.number(),
    expiresAt: z.number()
  }),
  'game:cancelled': z.any(),
  'game:role': z.object({
    role: RoleSchema,
    allies: z.array(z.object({ id: z.string(), name: z.string() })).optional()
  }),
  'game:phase': z.object({
    phase: PhaseSchema,
    round: z.number(),
    timerExpiresAt: z.number().nullable()
  }),
  'game:night_ack': z.object({
    success: z.boolean()
  }),
  'game:dawn': DawnResultSchema,
  'game:detective_result': DetectiveEntrySchema,
  'game:vote_count': z.object({
    votesIn: z.number(),
    totalVoters: z.number()
  }),
  'game:vote_extension': z.object({
    newExpiresAt: z.number()
  }),
  'game:vote_results': VoteResultSchema,
  'game:over': GameOverPayloadSchema,
  'player:reconnected': z.object({
    gameState: GameStateSchema
  })
} as const;

export type ServerEvents = {
  [K in keyof typeof ServerEventsSchema]: z.infer<typeof ServerEventsSchema[K]>
};
