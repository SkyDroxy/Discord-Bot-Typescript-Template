import type { DiscordBot } from '@client/discord.bot';
import { expireUnlessHandled, replyEphemeral } from '@utils/reply';
import type { AnySelectMenuInteraction } from 'discord.js';
import { messages } from '@/config/messages';

export const event: IEvent = {
  name: 'selectMenuInteractionCreate',
  once: false,
  execute: async (bot: DiscordBot, interaction: AnySelectMenuInteraction) => {
    bot.logger.debug(`Select menu ${interaction.customId} selected`);

    // Exact id first, then registered prefixes (bot.registerSelectMenuPrefix).
    const action = bot.findSelectMenuAction(interaction.customId);
    // Not registered: a collector of the command may answer it.
    if (!action) return expireUnlessHandled(interaction);

    try {
      await action(bot, interaction);
    } catch (error) {
      bot.logger.error('Error executing select menu action:', error);
      await replyEphemeral(interaction, messages.actionError);
    }
  },
};
