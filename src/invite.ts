import { consola } from 'consola';
import { REST, Routes } from 'discord.js';
import { getEnv } from '@/config/env';
import { inviteUrl } from '@/config/permissions';

// Prints the install link with the permissions of src/config/permissions.ts.
async function invite() {
  const { botToken, devGuildId } = getEnv();
  const rest = new REST({ version: '10' }).setToken(botToken);
  const { id } = (await rest.get(Routes.currentApplication())) as {
    id: string;
  };
  consola.log(inviteUrl(id));
  if (devGuildId) consola.log(`Test server: ${inviteUrl(id, devGuildId)}`);
}

invite().catch((error) => {
  consola.error(error);
  process.exitCode = 1;
});
