import type { DiscordBot } from '@client/discord.bot';
import {
  type ChatInputCommandInteraction,
  InteractionContextType,
  Locale,
  MessageFlags,
} from 'discord.js';

export const command: ICommandFile = {
  name: 'ping',
  description: 'Replies with Pong!',
  descriptionLocalizations: { [Locale.French]: 'Répond Pong !' },
  cooldown: 5, // seconds
  developer: false,
  flags: MessageFlags.Ephemeral,
  // Usable in servers and in DMs with the bot.
  // To make it user-installable, enable "User Install" in the Developer Portal, then add:
  // integrationTypes: [ApplicationIntegrationType.GuildInstall, ApplicationIntegrationType.UserInstall],
  // and InteractionContextType.PrivateChannel to contexts.
  contexts: [InteractionContextType.Guild, InteractionContextType.BotDM],
  execute: async (
    bot: DiscordBot,
    interaction: ChatInputCommandInteraction,
  ): Promise<void> => {
    await interaction.reply({
      content: `Pong! ${bot.ws.ping}ms`,
      flags: command.flags,
    });
  },
};
