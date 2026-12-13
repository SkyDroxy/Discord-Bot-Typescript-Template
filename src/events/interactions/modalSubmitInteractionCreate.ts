import type { DiscordBot } from '@client/discord.bot';
import { replyEphemeral } from '@utils/reply';
import type { ModalSubmitInteraction } from 'discord.js';

export const event: IEvent = {
  name: 'modalSubmitInteractionCreate',
  once: false,
  execute: async (bot: DiscordBot, interaction: ModalSubmitInteraction) => {
    bot.logger.info(`Modal ${interaction.customId} submitted`);
    bot.currentUser = interaction.user;

    const modal = bot.modals.get(interaction.customId);
    if (!modal?.file.execute) return;
    if (modal.file.developer && !bot.isDeveloper(interaction.user.id)) {
      return await replyEphemeral(
        interaction,
        'You do not have access to this modal.',
      );
    }

    try {
      await modal.file.execute(bot, interaction);
    } catch (error) {
      bot.logger.error('Error executing modal:', error);
      await replyEphemeral(
        interaction,
        'There was an error while submitting this modal!',
      );
    }
  },
};
