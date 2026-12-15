import type { DiscordBot } from '@client/discord.bot';
import { type Client, Events } from 'discord.js';
import { getApi, waitForApi } from '@/api/client';
import { syncCommands } from '@/handlers/sync';

export const event: IEvent = {
  name: Events.ClientReady,
  once: true,
  execute: async (bot: DiscordBot, client: Client<true>): Promise<void> => {
    bot.logger.success(`Logged in as ${client.user.tag}`);

    const commands = await syncCommands(client).catch(
      (error) => `NOT REGISTERED: ${error.message}`,
    );
    bot.logger.info(`Commands: ${commands}`);

    // The API may still be starting (cold start of the whole stack): wait for it before
    // starting what depends on it, without blocking the bot.
    const api = getApi();
    if (api) {
      bot.apiReady = waitForApi(api, (error, delay) =>
        bot.logger.warn(
          `API ${api.baseUrl} unreachable (${error.message}), new try in ${delay / 1000} s`,
        ),
      ).then(() => bot.logger.success(`API ${api.baseUrl} online`));
    }
  },
};
