import type { DiscordBot } from '@client/discord.bot';
import { type Client, Events } from 'discord.js';

export const event: IEvent = {
  name: Events.ClientReady,
  once: true,
  execute: async (bot: DiscordBot, client: Client<true>): Promise<void> => {
    bot.logger.success(`Logged in as ${client.user.tag}`);
  },
};
