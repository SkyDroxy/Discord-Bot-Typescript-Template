import { consola } from 'consola';
import { type ApplicationCommandData, type Client, Events } from 'discord.js';
import { getEnv } from '@/config/env';
import { isModuleEnabled } from '@/config/modules';
import { type BuiltCommands, buildCommands } from '@/handlers/commands.handler';

type Registered = {
  name: string;
  equals(data: ApplicationCommandData): boolean;
};

const nameOf = (data: object) => (data as { name: string }).name;

/** True when the declared commands differ from those Discord already has. */
export function commandsChanged(
  registered: Iterable<Registered>,
  body: object[],
): boolean {
  const byName = new Map([...registered].map((c) => [c.name, c]));
  return (
    byName.size !== body.length ||
    body.some((data) => {
      const current = byName.get(nameOf(data));
      return !current?.equals(data as ApplicationCommandData);
    })
  );
}

/** Splits the payload: global commands, and module commands registered per server. */
export function splitCommands({
  body,
  modules,
}: Pick<BuiltCommands, 'body' | 'modules'>) {
  return {
    global: body.filter((data) => !modules.has(nameOf(data))),
    perGuild: body.filter((data) => modules.has(nameOf(data))),
  };
}

/**
 * In production (Docker image: NODE_ENV=production) and without DEV_GUILD_ID, the bot
 * registers its own commands at startup: a deploy is enough, no `npm run deploy`.
 */
export const managed = (env = getEnv(), nodeEnv = process.env.NODE_ENV) =>
  !env.devGuildId && nodeEnv === 'production';

let built: Promise<BuiltCommands> | null = null;
const commandsOnce = () => {
  built ??= buildCommands();
  return built;
};

/** Registers the module commands of one server if they changed. No effect outside production. */
export async function syncGuild(
  client: Client<true>,
  guildId: string,
): Promise<boolean> {
  if (!managed()) return false;
  const commands = await commandsOnce();
  const { perGuild } = splitCommands(commands);
  if (!perGuild.length) return false;
  const enabled = await Promise.all(
    perGuild.map((data) =>
      isModuleEnabled(guildId, commands.modules.get(nameOf(data))),
    ),
  );
  const wanted = perGuild.filter((_, i) => enabled[i]);
  const manager = client.application.commands;
  if (!commandsChanged((await manager.fetch({ guildId })).values(), wanted))
    return false;
  await manager.set(wanted as ApplicationCommandData[], guildId);
  return true;
}

/**
 * At startup, in production: registers the global commands, then the module commands of
 * every server, only when they changed (Discord limits command creations per day).
 * Locally (DEV_GUILD_ID set, or not production) it touches nothing: `npm run deploy`.
 * Returns a one-line summary for the startup log.
 */
export async function syncCommands(client: Client<true>): Promise<string> {
  const { devGuildId } = getEnv();
  if (devGuildId) {
    if (process.env.NODE_ENV === 'production')
      consola.warn(
        `DEV_GUILD_ID (${devGuildId}) is set in production: the bot registers nothing, and \`npm run deploy\` would only reach that server. Remove it from the production variables.`,
      );
    return `test server ${devGuildId} (npm run deploy)`;
  }
  if (!managed()) return 'not registered (npm run deploy)';

  const commands = await commandsOnce();
  const { global, perGuild } = splitCommands(commands);
  const done: string[] = [];
  const manager = client.application.commands;
  if (commandsChanged((await manager.fetch()).values(), global)) {
    await manager.set(global as ApplicationCommandData[]);
    done.push(`${global.length} global registered`);
  }
  if (perGuild.length) {
    let changed = 0;
    for (const guildId of client.guilds.cache.keys()) {
      const ok = await syncGuild(client, guildId).catch((error) => {
        consola.warn(`Commands of server ${guildId}: ${error.message}`);
        return false;
      });
      if (ok) changed++;
    }
    if (changed) done.push(`modules updated on ${changed} server(s)`);
    // A new server gets its module commands right away.
    client.on(Events.GuildCreate, (guild) => {
      syncGuild(client, guild.id).catch((error) =>
        consola.warn(`Commands of server ${guild.id}: ${error.message}`),
      );
    });
  }
  return done.length ? done.join(', ') : 'up to date';
}
