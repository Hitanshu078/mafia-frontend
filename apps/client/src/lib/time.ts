/** Formats a server-authoritative absolute deadline as a MM:SS countdown string. */
export function formatCountdown(expiresAt: number | null, nowMs: number): string {
  if (expiresAt === null) return '00:00'
  const remainingMs = Math.max(0, expiresAt - nowMs)
  const totalSeconds = Math.ceil(remainingMs / 1000)
  const m = Math.floor(totalSeconds / 60)
  const s = totalSeconds % 60
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
}
