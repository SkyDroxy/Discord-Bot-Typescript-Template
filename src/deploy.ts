import { consola } from 'consola';
import { REST, Routes } from 'discord.js';
import { getEnv } from '@/config/env';
import { buildCommands } from '@/handlers/commands.handler';

// Registers the commands with Discord. Run it only when command definitions change:
// Discord limits command creations per day. `--clear` removes them all.
async function deploy() {
  const { botToken, devGuildId } = getEnv();
  const clear = process.argv.includes('--clear');
  const rest = new REST({ version: '10' }).setToken(botToken);
  const { id: applicationId } = (await rest.get(
    Routes.currentApplication(),
  )) as { id: string };

  const { body, table } = clear
    ? { body: [], table: '' }
    : await buildCommands();
  if (table) consola.log(table);

  // DEV_GUILD_ID: instant updates on one server. Otherwise global.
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
