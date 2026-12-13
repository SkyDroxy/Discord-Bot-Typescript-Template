const expirations = new Map<string, number>();

/**
 * Starts a cooldown for `key` unless one is running.
 * Returns the seconds left (0 = allowed, and the cooldown starts now).
 * shortcut: in-memory, reset on restart and not shared between shards; use Redis if you shard.
 */
export function checkCooldown(
  key: string,
  seconds: number,
  now = Date.now(),
): number {
  const expiresAt = expirations.get(key) ?? 0;
  if (expiresAt > now) return Math.ceil((expiresAt - now) / 1000);
  expirations.set(key, now + seconds * 1000);
  // Drop the entry once expired so the map does not grow forever
  setTimeout(() => expirations.delete(key), seconds * 1000).unref();
  return 0;
}
