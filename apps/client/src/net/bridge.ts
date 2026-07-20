import { socketClient } from './socketClient';
import { useGameStore } from '../game/gameStore';
import { toast } from '../hooks/use-toast';
import { playSound, setSoundEffectsEnabled } from '../lib/sounds';

let initialized = false;

/**
 * Wires every server->client event to its matching store action and opens
 * the connection. Called once at app boot (see main.tsx) — socketClient.on()
 * overwrites a single handler slot per event, so re-calling this is harmless,
 * but there's no reason to.
 */
export function initSocketBridge(): void {
  if (initialized) return;
  initialized = true;

  const store = useGameStore.getState();

  useGameStore.subscribe((state, prevState) => {
    if (state.settings?.soundEffects !== prevState.settings?.soundEffects) {
      setSoundEffectsEnabled(state.settings?.soundEffects ?? true);
    }
  });

  socketClient.on('room:created', (payload) => {
    store.applyRoomCreated(payload);
    playSound('lobbyJoin');
  });
  socketClient.on('room:joined', (payload) => {
    store.applyRoomJoined(payload);
    playSound('lobbyJoin');
  });
  socketClient.on('room:updated', (payload) => {
    const previousCount = useGameStore.getState().players.length;
    store.applyRoomUpdated(payload);
    if (payload.players.length > previousCount) playSound('playerJoined');
  });
  socketClient.on('room:host_transferred', store.applyRoomHostTransferred);
  socketClient.on('game:countdown', store.applyGameCountdown);
  socketClient.on('game:cancelled', store.applyGameCancelled);
  socketClient.on('game:role', (payload) => {
    store.applyGameRole(payload);
    playSound('roleReveal');
  });
  socketClient.on('game:phase', (payload) => {
    store.applyGamePhase(payload);
    if (payload.phase === 'countdown') playSound('gameStart');
    else if (payload.phase === 'night') playSound('nightBegins');
    else if (payload.phase === 'discussion') playSound('dayBegins');
  });
  socketClient.on('game:night_ack', store.applyGameNightAck);
  socketClient.on('game:dawn', (payload) => {
    store.applyDawnResult(payload);
    if (payload.killed) playSound('playerEliminated');
  });
  socketClient.on('game:detective_result', store.applyGameDetectiveResult);
  socketClient.on('game:vote_count', store.applyGameVoteCount);
  socketClient.on('game:vote_extension', store.applyGameVoteExtension);
  socketClient.on('game:vote_results', (payload) => {
    store.applyGameVoteResults(payload);
    if (payload.eliminated) playSound('playerEliminated');
  });
  socketClient.on('game:over', (payload) => {
    const myRole = useGameStore.getState().myRole;
    const won = myRole ? (payload.winner === 'mafia') === (myRole === 'mafia') : payload.winner === 'city';
    store.applyGameOver(payload);
    playSound(won ? 'victory' : 'defeat');
  });
  socketClient.on('player:reconnected', store.applyPlayerReconnected);

  socketClient.on('room:kicked', () => {
    store.applyRoomKicked();
    toast({ title: 'Removed from room', description: 'The host kicked you from the lobby.', variant: 'destructive' });
  });

  socketClient.on('room:expired', () => {
    store.applyRoomExpired();
    toast({ title: 'Room closed', description: 'This room expired due to inactivity.', variant: 'destructive' });
  });

  socketClient.on('room:error', (payload) => {
    store.applyRoomError(payload);
    if (payload.code === 'not_found' && !useGameStore.getState().roomCode) {
      // A failed player:rejoin — the stored session is dead, drop it so the
      // Landing screen stops offering a "Rejoin" that will never work.
      store.forgetSession();
    }
    toast({ title: 'Error', description: payload.message, variant: 'destructive' });
  });

  socketClient.connect();
}
