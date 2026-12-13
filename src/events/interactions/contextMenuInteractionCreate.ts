import type { DiscordBot } from '@client/discord.bot';
import { guardCommand } from '@utils/command.guard';
import { replyEphemeral } from '@utils/reply';
import type {
  MessageContextMenuCommandInteraction,
  UserContextMenuCommandInteraction,
} from 'discord.js';

export const event: IEvent = {
  name: 'contextMenuInteractionCreate',
  once: false,
  execute: async (
    bot: DiscordBot,
    interaction:
      | UserContextMenuCommandInteraction
      | MessageContextMenuCommandInteraction,
  ) => {
    bot.logger.info(`${interaction.commandName} context menu provided`);
    bot.currentUser = interaction.user;

    const command = bot.commands.get(interaction.commandName);
    bot.currentUsedCommand = command;

    if (!(await guardCommand(bot, interaction, command))) return;

    try {
      await command.execute(bot, interaction);
    } catch (error) {
      bot.logger.error(error);
      await replyEphemeral(
        interaction,
        'There was an error while executing this command!',
      );
    }
  },
};
