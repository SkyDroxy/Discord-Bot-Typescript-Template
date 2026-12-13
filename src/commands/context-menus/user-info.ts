import type { DiscordBot } from '@client/discord.bot';
import {
  ApplicationCommandType,
  MessageFlags,
  type UserContextMenuCommandInteraction,
} from 'discord.js';

// Right click on a user > Apps > User info
export const command: ICommandFile = {
  name: 'User info',
  description: '',
  type: ApplicationCommandType.User,
  developer: false,
  execute: async (
    bot: DiscordBot,
    interaction: UserContextMenuCommandInteraction,
  ): Promise<void> => {
    const user = interaction.targetUser;
    await interaction.reply({
      content: `${user.tag} (${user.id})\nCreated <t:${Math.floor(user.createdTimestamp / 1000)}:R>`,
      flags: MessageFlags.Ephemeral,
    });
  },
};
