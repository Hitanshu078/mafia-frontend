// Small synthesized sound-effect engine (Web Audio API oscillators — no
// external audio assets to fetch/license/bundle). Each effect is a short
// tone or tone sequence, kept subtle on purpose.

export type SoundName =
  | 'lobbyJoin'
  | 'playerJoined'
  | 'buttonClick'
  | 'gameStart'
  | 'nightBegins'
  | 'dayBegins'
  | 'voteCast'
  | 'playerEliminated'
  | 'roleReveal'
  | 'victory'
  | 'defeat'
  | 'timerWarning'
  | 'timerEnd'

let audioCtx: AudioContext | null = null
let enabled = true

export function setSoundEffectsEnabled(value: boolean): void {
  enabled = value
}

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!audioCtx) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return null
    audioCtx = new Ctor()
  }
  if (audioCtx.state === 'suspended') void audioCtx.resume()
  return audioCtx
}

function tone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  peakGain = 0.16,
  type: OscillatorType = 'sine',
): void {
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.value = freq

  const t0 = ctx.currentTime + startOffset
  gain.gain.setValueAtTime(0.0001, t0)
  gain.gain.linearRampToValueAtTime(peakGain, t0 + 0.015)
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration)

  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(t0)
  osc.stop(t0 + duration + 0.03)
}

const SOUND_DEFS: Record<SoundName, (ctx: AudioContext) => void> = {
  lobbyJoin: (ctx) => tone(ctx, 523, 0, 0.14),
  playerJoined: (ctx) => {
    tone(ctx, 660, 0, 0.08)
    tone(ctx, 880, 0.06, 0.1)
  },
  buttonClick: (ctx) => tone(ctx, 720, 0, 0.045, 0.1, 'square'),
  gameStart: (ctx) => {
    tone(ctx, 440, 0, 0.15)
    tone(ctx, 660, 0.12, 0.2)
    tone(ctx, 880, 0.24, 0.28)
  },
  nightBegins: (ctx) => {
    tone(ctx, 220, 0, 0.45, 0.14)
    tone(ctx, 165, 0.12, 0.55, 0.11)
  },
  dayBegins: (ctx) => {
    tone(ctx, 587, 0, 0.15)
    tone(ctx, 784, 0.12, 0.25)
  },
  voteCast: (ctx) => tone(ctx, 500, 0, 0.08, 0.14, 'triangle'),
  playerEliminated: (ctx) => {
    tone(ctx, 300, 0, 0.3, 0.16, 'sawtooth')
    tone(ctx, 180, 0.15, 0.4, 0.13, 'sawtooth')
  },
  roleReveal: (ctx) => {
    tone(ctx, 440, 0, 0.12)
    tone(ctx, 554, 0.1, 0.12)
    tone(ctx, 659, 0.2, 0.3)
  },
  victory: (ctx) => {
    tone(ctx, 523, 0, 0.15)
    tone(ctx, 659, 0.12, 0.15)
    tone(ctx, 784, 0.24, 0.15)
    tone(ctx, 1046, 0.36, 0.45)
  },
  defeat: (ctx) => {
    tone(ctx, 392, 0, 0.3, 0.16, 'sawtooth')
    tone(ctx, 311, 0.2, 0.3, 0.14, 'sawtooth')
    tone(ctx, 261, 0.4, 0.5, 0.12, 'sawtooth')
  },
  timerWarning: (ctx) => {
    tone(ctx, 880, 0, 0.07, 0.12, 'square')
    tone(ctx, 880, 0.15, 0.07, 0.12, 'square')
  },
  timerEnd: (ctx) => tone(ctx, 220, 0, 0.35, 0.15, 'square'),
}

export function playSound(name: SoundName): void {
  if (!enabled) return
  const ctx = getContext()
  if (!ctx) return
  try {
    SOUND_DEFS[name](ctx)
  } catch {
    // Audio is best-effort — never let it break gameplay.
  }
}
