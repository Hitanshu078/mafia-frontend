import { createAvatar } from "@dicebear/core"
import * as identicon from "@dicebear/identicon"

// Geometric, identity-flavored avatars fit a game about hidden allegiances
// better than cartoon faces, and DiceBear renders them fully client-side
// (no network request per avatar).

const cache = new Map<number, string>()

/** Deterministic avatar for a given avatarId — same id always renders the same image. */
export function playerAvatarUrl(avatarId: number): string {
  const cached = cache.get(avatarId)
  if (cached) return cached

  const uri = createAvatar(identicon, {
    seed: `mafia-avatar-${avatarId}`,
    size: 64,
  }).toDataUri()

  cache.set(avatarId, uri)
  return uri
}
