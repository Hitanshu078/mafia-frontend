import type { Player, RoomSettings } from '@mafia/types';

export const mockSettings: RoomSettings = {
  discussionTimer: 150,
  voteTimer: 10,
  nightTimer: 10,
  roleRevealOnDeath: true,
  allowHostExtension: true,
  soundEffects: false,
};

export const basePlayers: Player[] = [
  { id: 'p1', name: 'PLAYER_01', avatarId: 1, isAlive: true, isHost: true, isConnected: true },
  { id: 'p2', name: 'GUEST_A', avatarId: 2, isAlive: true, isHost: false, isConnected: true },
  { id: 'p3', name: 'SHADOW', avatarId: 3, isAlive: true, isHost: false, isConnected: true },
];

export const twelveCharPlayers: Player[] = [
  { id: 'p1', name: 'PLAYERONE123', avatarId: 1, isAlive: true, isHost: true, isConnected: true },
  { id: 'p2', name: 'GAMERGUEST12', avatarId: 2, isAlive: true, isHost: false, isConnected: true },
];

export const fullLobbyPlayers: Player[] = Array.from({ length: 15 }, (_, i) => ({
  id: `p${i + 1}`,
  name: `PLAYER_${i + 1}`,
  avatarId: (i % 15) + 1,
  isAlive: true,
  isHost: i === 0,
  isConnected: true
}));

export const disconnectedPlayer: Player = { 
  id: 'p4', name: 'DROPPED', avatarId: 4, isAlive: true, isHost: false, isConnected: false 
};
export const deadPlayer: Player = { 
  id: 'p5', name: 'CORPSE', avatarId: 5, isAlive: false, isHost: false, isConnected: true 
};

export const fixtures: Record<string, () => void> = {};

// We will inject the useGameStore into the fixtures runner.
export function applyFixture(name: string, storeActions: any) {
  if (fixtures[name]) {
    fixtures[name].call(storeActions);
  }
}

fixtures['Hot Room: 3 Players'] = function(this: any) {
  this.applyRoomJoined({
    code: 'XK9Z2',
    sessionToken: 'xyz',
    players: basePlayers,
    settings: mockSettings,
    player: basePlayers[0]
  });
};

fixtures['Hot Room: Non-Host'] = function(this: any) {
  this.applyRoomJoined({
    code: 'XK9Z2',
    sessionToken: 'xyz',
    players: basePlayers,
    settings: mockSettings,
    player: basePlayers[1]
  });
};

fixtures['Hot Room: Full Lobby'] = function(this: any) {
  this.applyRoomJoined({
    code: 'FULLB',
    sessionToken: 'xyz',
    players: fullLobbyPlayers,
    settings: mockSettings,
    player: fullLobbyPlayers[0]
  });
};

fixtures['Hot Room: Empty Lobby'] = function(this: any) {
  this.applyRoomJoined({
    code: 'EMPTY',
    sessionToken: 'xyz',
    players: [basePlayers[0]],
    settings: mockSettings,
    player: basePlayers[0]
  });
};

fixtures['Hot Room: 12-char names'] = function(this: any) {
  this.applyRoomJoined({
    code: 'LONGN',
    sessionToken: 'xyz',
    players: twelveCharPlayers,
    settings: mockSettings,
    player: twelveCharPlayers[0]
  });
};

fixtures['Hot Room: Disconnected & Dead (Edge)'] = function(this: any) {
  this.applyRoomJoined({
    code: 'EDGES',
    sessionToken: 'xyz',
    players: [...basePlayers, disconnectedPlayer, deadPlayer],
    settings: mockSettings,
    player: basePlayers[0]
  });
};

fixtures['Landing: Default'] = function(this: any) {};
fixtures['Landing: Returning Session'] = function(this: any) {};
fixtures['Landing: Browser Incompatible'] = function(this: any) {};
fixtures['Landing: Reduced Motion'] = function(this: any) {};

fixtures['Code Entry: Empty'] = function(this: any) {};
fixtures['Code Entry: Validating'] = function(this: any) {};
fixtures['Code Entry: Error'] = function(this: any) {};
fixtures['Code Entry: Scanner'] = function(this: any) {};

fixtures['Name Entry: Default'] = function(this: any) {};
fixtures['Name Entry: Error'] = function(this: any) {};

fixtures['Countdown: 10s (Countdown)'] = function(this: any) {};
fixtures['Countdown: 5s (Welcome)'] = function(this: any) {};
fixtures['Countdown: 1s (Hide)'] = function(this: any) {};

fixtures['Role Reveal: Mafia'] = function(this: any) {};
fixtures['Role Reveal: Mafia (2 Mafia)'] = function(this: any) {};
fixtures['Role Reveal: Mafia (3 Mafia)'] = function(this: any) {};
fixtures['Role Reveal: Doctor'] = function(this: any) {};
fixtures['Role Reveal: Detective'] = function(this: any) {};
fixtures['Role Reveal: Villager'] = function(this: any) {};
fixtures['Role Reveal: Mafia (Ack)'] = function(this: any) {};

fixtures['Night: Mafia'] = function(this: any) { this.applyRoomJoined({ code: 'XK9Z2', sessionToken: 'xyz', players: fullLobbyPlayers, settings: mockSettings, player: fullLobbyPlayers[0] }); };
fixtures['Night: Mafia selected'] = function(this: any) { this.applyRoomJoined({ code: 'XK9Z2', sessionToken: 'xyz', players: fullLobbyPlayers, settings: mockSettings, player: fullLobbyPlayers[0] }); };
fixtures['Night: Mafia confirmed'] = function(this: any) { this.applyRoomJoined({ code: 'XK9Z2', sessionToken: 'xyz', players: fullLobbyPlayers, settings: mockSettings, player: fullLobbyPlayers[0] }); };
fixtures['Night: Doctor'] = function(this: any) { this.applyRoomJoined({ code: 'XK9Z2', sessionToken: 'xyz', players: fullLobbyPlayers, settings: mockSettings, player: fullLobbyPlayers[0] }); };
fixtures['Night: Doctor selected'] = function(this: any) { this.applyRoomJoined({ code: 'XK9Z2', sessionToken: 'xyz', players: fullLobbyPlayers, settings: mockSettings, player: fullLobbyPlayers[0] }); };
fixtures['Night: Doctor confirmed'] = function(this: any) { this.applyRoomJoined({ code: 'XK9Z2', sessionToken: 'xyz', players: fullLobbyPlayers, settings: mockSettings, player: fullLobbyPlayers[0] }); };
fixtures['Night: Doctor protected'] = function(this: any) { this.applyRoomJoined({ code: 'XK9Z2', sessionToken: 'xyz', players: fullLobbyPlayers, settings: mockSettings, player: fullLobbyPlayers[0] }); };
fixtures['Night: Detective'] = function(this: any) { this.applyRoomJoined({ code: 'XK9Z2', sessionToken: 'xyz', players: fullLobbyPlayers, settings: mockSettings, player: fullLobbyPlayers[0] }); };
fixtures['Night: Detective selected'] = function(this: any) { this.applyRoomJoined({ code: 'XK9Z2', sessionToken: 'xyz', players: fullLobbyPlayers, settings: mockSettings, player: fullLobbyPlayers[0] }); };
fixtures['Night: Detective result_mafia'] = function(this: any) { this.applyRoomJoined({ code: 'XK9Z2', sessionToken: 'xyz', players: fullLobbyPlayers, settings: mockSettings, player: fullLobbyPlayers[0] }); };
fixtures['Night: Detective result_innocent'] = function(this: any) { this.applyRoomJoined({ code: 'XK9Z2', sessionToken: 'xyz', players: fullLobbyPlayers, settings: mockSettings, player: fullLobbyPlayers[0] }); };
fixtures['Night: Villager'] = function(this: any) { this.applyRoomJoined({ code: 'XK9Z2', sessionToken: 'xyz', players: fullLobbyPlayers, settings: mockSettings, player: fullLobbyPlayers[0] }); };

fixtures['Dawn: Kill'] = function(this: any) {};
fixtures['Dawn: Saved'] = function(this: any) {};
fixtures['Dawn: Peaceful'] = function(this: any) {};

fixtures['Discussion: Default'] = function(this: any) { this.applyRoomJoined({ code: 'XK9Z2', sessionToken: 'xyz', players: fullLobbyPlayers, settings: mockSettings, player: fullLobbyPlayers[0] }); };

fixtures['Voting: Default'] = function(this: any) { this.applyRoomJoined({ code: 'XK9Z2', sessionToken: 'xyz', players: fullLobbyPlayers, settings: mockSettings, player: fullLobbyPlayers[0] }); };
fixtures['Voting: Full'] = function(this: any) { this.applyRoomJoined({ code: 'XK9Z2', sessionToken: 'xyz', players: fullLobbyPlayers, settings: mockSettings, player: fullLobbyPlayers[0] }); };

fixtures['Vote Results: Guilty'] = function(this: any) {};
fixtures['Vote Results: Tie'] = function(this: any) {};
fixtures['Vote Results: Abstained'] = function(this: any) {};

fixtures['Game Over: Town Wins'] = function(this: any) { this.applyRoomJoined({ code: 'XK9Z2', sessionToken: 'xyz', players: fullLobbyPlayers, settings: mockSettings, player: fullLobbyPlayers[0] }); };
fixtures['Game Over: Mafia Wins'] = function(this: any) { this.applyRoomJoined({ code: 'XK9Z2', sessionToken: 'xyz', players: fullLobbyPlayers, settings: mockSettings, player: fullLobbyPlayers[0] }); };

fixtures['Spectator: Default'] = function(this: any) { 
  this.applyRoomJoined({ code: 'XK9Z2', sessionToken: 'xyz', players: fullLobbyPlayers, settings: mockSettings, player: fullLobbyPlayers[0] }); 
  this.applyGamePhase({ phase: 'discussion', round: 1, timerExpiresAt: Date.now() + 150000 });
};

fixtures['Overlays: Default'] = function(this: any) {};
