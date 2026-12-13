import type { DiscordBot } from '@client/discord.bot';
import type { AutocompleteInteraction } from 'discord.js';

export const event: IEvent = {
  name: 'autocompleteInteractionCreate',
  once: false,
  execute: async (bot: DiscordBot, interaction: AutocompleteInteraction) => {
    const subCommandGroup = interaction.options.getSubcommandGroup(false);
    const subCommand = interaction.options.getSubcommand(false);
    const fullName = [interaction.commandName, subCommandGroup, subCommand]
      .filter(Boolean)
      .join(' ');

    const command = bot.commands.get(fullName);
    if (!command?.autocomplete) return;
    if (command.developer && !bot.isDeveloper(interaction.user.id)) {
      return await interaction.respond([]);
    }

    try {
      await command.autocomplete(bot, interaction);
    } catch (error) {
      bot.logger.error(`Autocomplete error on ${fullName}:`, error);
    }
  },
};
