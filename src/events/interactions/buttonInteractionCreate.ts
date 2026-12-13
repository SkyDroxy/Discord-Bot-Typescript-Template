import type { DiscordBot } from '@client/discord.bot';
import { replyEphemeral } from '@utils/reply';
import type { ButtonInteraction } from 'discord.js';

export const event: IEvent = {
  name: 'buttonInteractionCreate',
  once: false,
  execute: async (bot: DiscordBot, interaction: ButtonInteraction) => {
    bot.logger.info(`Button ${interaction.customId} clicked`);

    const action = bot.buttonActions.get(interaction.customId);
    if (!action) return await replyEphemeral(interaction, 'Action not found.');

    bot.currentUser = interaction.user;

    try {
      await action.execute(bot, interaction);
    } catch (error) {
      bot.logger.error('Error executing button action:', error);
      await replyEphemeral(
        interaction,
        'There was an error executing this action.',
      );
    }
  },
};
