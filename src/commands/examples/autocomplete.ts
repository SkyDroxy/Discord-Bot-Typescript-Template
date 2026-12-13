import type { DiscordBot } from '@client/discord.bot';
import {
  type AutocompleteInteraction,
  type ChatInputCommandInteraction,
  MessageFlags,
} from 'discord.js';
import { OptionBuilder } from '@/builders/option.builder';

const fruits = [
  'Apple',
  'Apricot',
  'Banana',
  'Cherry',
  'Grape',
  'Lemon',
  'Mango',
  'Orange',
  'Peach',
  'Pear',
];

export const command: ICommandFile = {
  name: 'example autocomplete',
  description: 'Autocomplete example',
  options: [
    new OptionBuilder()
      .setName('fruit')
      .setDescription('Start typing a fruit')
      .setDescriptionLocalizations({ fr: 'Commencez à taper un fruit' })
      .setRequired(true)
      .setAutocomplete(true)
      .build(),
  ],
  developer: false,
  flags: MessageFlags.Ephemeral,
  autocomplete: async (
    bot: DiscordBot,
    interaction: AutocompleteInteraction,
  ): Promise<void> => {
    const focused = interaction.options.getFocused().toLowerCase();
    await interaction.respond(
      fruits
        .filter((fruit) => fruit.toLowerCase().startsWith(focused))
        .slice(0, 25) // Discord limit
        .map((fruit) => ({ name: fruit, value: fruit })),
    );
  },
  execute: async (
    bot: DiscordBot,
    interaction: ChatInputCommandInteraction,
  ): Promise<void> => {
    const fruit = interaction.options.getString('fruit', true);
    await interaction.reply({
      content: `You picked ${fruit}`,
      flags: command.flags,
    });
  },
};
