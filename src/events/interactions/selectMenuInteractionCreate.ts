import type { DiscordBot } from '@client/discord.bot';
import { expireUnlessHandled, replyEphemeral } from '@utils/reply';
import type { AnySelectMenuInteraction } from 'discord.js';

export const event: IEvent = {
  name: 'selectMenuInteractionCreate',
  once: false,
  execute: async (bot: DiscordBot, interaction: AnySelectMenuInteraction) => {
    bot.logger.debug(`Select menu ${interaction.customId} selected`);

    const action = bot.selectMenuActions.get(interaction.customId);
    // Not registered: a collector of the command may answer it.
    if (!action) return expireUnlessHandled(interaction);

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
