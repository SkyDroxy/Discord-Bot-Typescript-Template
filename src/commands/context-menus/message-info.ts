import type { DiscordBot } from '@client/discord.bot';
import {
  ApplicationCommandType,
  type MessageContextMenuCommandInteraction,
  MessageFlags,
} from 'discord.js';

// Right click on a message > Apps > Message info
export const command: ICommandFile = {
  name: 'Message info',
  description: '',
  type: ApplicationCommandType.Message,
  developer: false,
  execute: async (
    bot: DiscordBot,
    interaction: MessageContextMenuCommandInteraction,
  ): Promise<void> => {
    const message = interaction.targetMessage;
    await interaction.reply({
      content: `Message by ${message.author} - ${message.url}`,
      flags: MessageFlags.Ephemeral,
    });
  },
};
