import { consola } from 'consola';
import { REST, Routes } from 'discord.js';
import { getEnv } from '@/config/env';
import { buildCommands } from '@/handlers/commands.handler';
import { splitCommands } from '@/handlers/sync';

// Registers the commands with Discord, from your computer. Run it only when command
// definitions change: Discord limits command creations per day. `--clear` removes them all.
// In production the bot registers its own commands at startup (src/handlers/sync.ts).
async function deploy() {
  const { botToken, devGuildId } = getEnv();
  const clear = process.argv.includes('--clear');
  const rest = new REST({ version: '10' }).setToken(botToken);
  const { id: applicationId } = (await rest.get(
    Routes.currentApplication(),
  )) as { id: string };

  const built = clear ? null : await buildCommands();
  if (built) consola.log(built.table);
  // DEV_GUILD_ID: every command, module commands included. Global: module commands are
  // registered per server by the bot (src/handlers/sync.ts), never globally.
  const { global, perGuild } = built
    ? splitCommands(built)
    : { global: [], perGuild: [] };
  const body = devGuildId ? [...global, ...perGuild] : global;
  if (!devGuildId && perGuild.length)
    consola.info(
      `${perGuild.length} module command(s) left out: the bot registers them per server in production.`,
    );

  // DEV_GUILD_ID: instant updates on one server. Otherwise global.
  if (devGuildId && process.env.NODE_ENV === 'production')
    consola.warn(
      'DEV_GUILD_ID is set with NODE_ENV=production: nothing is registered globally.',
    );
  await rest.put(
    devGuildId
      ? Routes.applicationGuildCommands(applicationId, devGuildId)
      : Routes.applicationCommands(applicationId),
    { body },
  );
  consola.success(
    `${clear ? 'Cleared' : `Registered ${body.length}`} command(s) ${devGuildId ? `on server ${devGuildId}` : 'globally'}.`,
  );
}

deploy().catch((error) => {
  consola.error(error);
  process.exitCode = 1;
});
