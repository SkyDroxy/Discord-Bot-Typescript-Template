import type { DiscordBot } from '@client/discord.bot';
import { replyEphemeral } from '@utils/reply';
import type { AnySelectMenuInteraction } from 'discord.js';

export const event: IEvent = {
  name: 'selectMenuInteractionCreate',
  once: false,
  execute: async (bot: DiscordBot, interaction: AnySelectMenuInteraction) => {
    bot.logger.info(`Select menu ${interaction.customId} selected`);

    const action = bot.selectMenuActions.get(interaction.customId);
    if (!action) return await replyEphemeral(interaction, 'Action not found.');

    bot.currentUser = interaction.user;

    try {
      await action.execute(bot, interaction);
    } catch (error) {
      bot.logger.error('Error executing select menu action:', error);
      await replyEphemeral(
        interaction,
        'There was an error executing this action.',
      );
    }
  },
};
