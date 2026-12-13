import type { DiscordBot } from '@client/discord.bot';
import { Events, type Interaction } from 'discord.js';

export const event: IEvent = {
  name: Events.InteractionCreate,
  once: false,
  execute: async (bot: DiscordBot, interaction: Interaction): Promise<any> => {
    let handler: string | undefined;
    if (interaction.isChatInputCommand())
      handler = 'chatInputInteractionCreate';
    else if (interaction.isContextMenuCommand())
      handler = 'contextMenuInteractionCreate';
    else if (interaction.isAutocomplete())
      handler = 'autocompleteInteractionCreate';
    else if (interaction.isModalSubmit())
      handler = 'modalSubmitInteractionCreate';
    else if (interaction.isButton()) handler = 'buttonInteractionCreate';
    else if (interaction.isAnySelectMenu())
      handler = 'selectMenuInteractionCreate';

    if (handler)
      return await bot.events.get(handler)?.execute(bot, interaction);
  },
};
