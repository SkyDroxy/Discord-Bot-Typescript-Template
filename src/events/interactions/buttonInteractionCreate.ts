import type { DiscordBot } from '@client/discord.bot';
import { expireUnlessHandled, replyEphemeral } from '@utils/reply';
import type { ButtonInteraction } from 'discord.js';
import { messages } from '@/config/messages';

export const event: IEvent = {
  name: 'buttonInteractionCreate',
  once: false,
  execute: async (bot: DiscordBot, interaction: ButtonInteraction) => {
    bot.logger.debug(`Button ${interaction.customId} clicked`);

    // Exact id first, then registered prefixes (bot.registerButtonPrefix).
    const action = bot.findButtonAction(interaction.customId);
    // Not registered: a collector of the command may answer it.
    if (!action) return expireUnlessHandled(interaction);

    try {
      await action(bot, interaction);
    } catch (error) {
      bot.logger.error('Error executing button action:', error);
      await replyEphemeral(interaction, messages.actionError);
    }
  },
};
