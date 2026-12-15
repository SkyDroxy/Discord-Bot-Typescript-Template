/**
 * Commands declared with `module: '<name>'` are registered per server, only where this
 * returns true, so a module turned off on a server hides its commands there.
 * Ask your API or database here, e.g.:
 *   return (await getApi()?.request<{ enabled: boolean }>(`/v1/guilds/${guildId}/modules/${module}`))?.enabled ?? true;
 * After a server changes its settings, call `syncGuild(client, guildId)` (src/handlers/sync.ts).
 */
export async function isModuleEnabled(
  _guildId: string,
  _module: string,
): Promise<boolean> {
  return true;
}
