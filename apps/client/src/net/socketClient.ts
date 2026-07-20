import { io } from 'socket.io-client';
import type { Socket } from 'socket.io-client';
import { ServerEventsSchema } from '@mafia/types';
import type { ServerEvents } from '@mafia/types';

const VITE_SOCKET_URL = import.meta.env.VITE_SOCKET_URL;

if (!VITE_SOCKET_URL) {
  throw new Error("VITE_SOCKET_URL is not set. A valid socket URL is required to connect to the game server.");
}

export type ClientEventMap = {
  'room:create': (payload: { playerName: string; avatarId: number }) => void;
  'room:join': (payload: { code: string; playerName: string; avatarId: number }) => void;
  'room:leave': () => void;
  'room:kick': (payload: { targetId: string }) => void;
  'room:settings': (payload: any) => void;
  'room:check': (payload: { code: string }, callback: (res: { exists: boolean; status: 'lobby' | 'in_game' | 'finished' | 'not_found' | 'full' }) => void) => void;
  'game:start': () => void;
  'game:cancel_start': () => void;
  'game:acknowledge_role': () => void;
  // targetId: null retracts the current selection (deselect/abstain).
  'game:night_action': (payload: { targetId: string | null }) => void;
  'game:vote': (payload: { targetId: string | null }) => void;
  'game:extend_timer': () => void;
  'game:end_discussion': () => void;
  'game:play_again': () => void;
  'player:rejoin': (payload: { sessionToken: string }) => void;
};

// Handlers that the store or other systems will register
type ServerEventHandlers = {
  [K in keyof ServerEvents]?: (payload: ServerEvents[K]) => void;
};

class SocketClient {
  private socket: Socket<ServerEvents, ClientEventMap>;
  private handlers: ServerEventHandlers = {};

  constructor() {
    this.socket = io(VITE_SOCKET_URL, {
      autoConnect: false,
      transports: ['websocket'],
    });

    this.socket.on('connect', () => {
      // Reconnection logic
      const sessionData = localStorage.getItem('mafia-session');
      if (sessionData) {
        try {
          const { sessionToken } = JSON.parse(sessionData);
          if (sessionToken) {
            this.emit('player:rejoin', { sessionToken });
          }
        } catch {
          console.error('Failed to parse session token for rejoin');
        }
      }
    });

    // Register wildcards or individual event listeners to zod-parse inbound payloads
    const serverEvents = Object.keys(ServerEventsSchema) as Array<keyof ServerEvents>;
    
    serverEvents.forEach((eventName) => {
      this.socket.on(eventName, (rawPayload: any) => {
        const schema = ServerEventsSchema[eventName];
        // Some events have no payload (z.any() or z.void())
        try {
          // parse the payload strictly
          const parsedPayload = schema.parse(rawPayload ?? {});
          
          const handler = this.handlers[eventName];
          if (handler) {
            // @ts-ignore
            handler(parsedPayload);
          }
        } catch (e) {
          throw new Error(`Malformed inbound server event [${eventName}]: ${e}`, { cause: e });
        }
      });
    });
  }

  public connect() {
    if (!this.socket.connected) {
      this.socket.connect();
    }
  }

  public disconnect() {
    this.socket.disconnect();
  }

  public on<K extends keyof ServerEvents>(event: K, handler: (payload: ServerEvents[K]) => void) {
    this.handlers[event] = handler;
  }

  public emit<K extends keyof ClientEventMap>(event: K, ...args: Parameters<ClientEventMap[K]>) {
    // @ts-ignore
    this.socket.emit(event, ...args);
  }
}

export const socketClient = new SocketClient();
