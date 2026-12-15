import type { DiscordBot } from '@client/discord.bot';
import { findByPrefix } from '@utils/prefix';
import { replyEphemeral } from '@utils/reply';
import type { ModalSubmitInteraction } from 'discord.js';
import { messages } from '@/config/messages';

export const event: IEvent = {
  name: 'modalSubmitInteractionCreate',
  once: false,
  execute: async (bot: DiscordBot, interaction: ModalSubmitInteraction) => {
    bot.logger.info(`Modal ${interaction.customId} submitted`);

    const modal = bot.modals.get(interaction.customId);
    // Modal built on the fly: registered by prefix (bot.registerModalPrefix). Neither:
    // an awaitModalSubmit of the command answers it.
    const execute =
      modal?.file.execute ??
      (modal
        ? undefined
        : findByPrefix(bot.modalPrefixes, interaction.customId));
    if (!execute) return;
    if (modal?.file.developer && !bot.isDeveloper(interaction.user.id)) {
      return await replyEphemeral(interaction, messages.modalForbidden);
    }

    try {
      await execute(bot, interaction);
    } catch (error) {
      bot.logger.error('Error executing modal:', error);
      await replyEphemeral(interaction, messages.modalError);
    }
  },
};
