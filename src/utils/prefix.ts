/** The handler whose prefix starts `customId`, the longest prefix winning; undefined if none. */
export function findByPrefix<T>(
  prefixes: ReadonlyMap<string, T>,
  customId: string,
): T | undefined {
  let found: { prefix: string; value: T } | undefined;
  for (const [prefix, value] of prefixes)
    if (
      customId.startsWith(prefix) &&
      prefix.length > (found?.prefix.length ?? -1)
    )
      found = { prefix, value };
  return found?.value;
}
