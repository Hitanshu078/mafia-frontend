import { socketClient } from './socketClient';
import { useGameStore } from '../game/gameStore';
import { toast } from '../hooks/use-toast';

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

  socketClient.on('room:created', store.applyRoomCreated);
  socketClient.on('room:joined', store.applyRoomJoined);
  socketClient.on('room:updated', store.applyRoomUpdated);
  socketClient.on('room:host_transferred', store.applyRoomHostTransferred);
  socketClient.on('game:countdown', store.applyGameCountdown);
  socketClient.on('game:cancelled', store.applyGameCancelled);
  socketClient.on('game:role', store.applyGameRole);
  socketClient.on('game:phase', store.applyGamePhase);
  socketClient.on('game:night_ack', store.applyGameNightAck);
  socketClient.on('game:dawn', store.applyDawnResult);
  socketClient.on('game:detective_result', store.applyGameDetectiveResult);
  socketClient.on('game:vote_count', store.applyGameVoteCount);
  socketClient.on('game:vote_extension', store.applyGameVoteExtension);
  socketClient.on('game:vote_results', store.applyGameVoteResults);
  socketClient.on('game:over', store.applyGameOver);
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
