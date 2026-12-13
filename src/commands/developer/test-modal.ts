import type { DiscordBot } from '@client/discord.bot';
import { type ChatInputCommandInteraction, MessageFlags } from 'discord.js';

export const command: ICommandFile = {
  name: 'test modal',
  description: 'Test Modal',
  options: [],
  developer: true,
  flags: MessageFlags.Ephemeral,
  execute: async (
    bot: DiscordBot,
    interaction: ChatInputCommandInteraction,
    args: IInteractionArg[],
  ): Promise<void> => {
    await interaction.showModal(bot.modals.get('modalTemplate').builder);
    return;
  },
};
