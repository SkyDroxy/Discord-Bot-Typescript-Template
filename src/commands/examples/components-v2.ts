import type { DiscordBot } from '@client/discord.bot';
import {
  ButtonStyle,
  type ChatInputCommandInteraction,
  Colors,
  ContainerBuilder,
  MediaGalleryBuilder,
  MessageFlags,
  SectionBuilder,
  SeparatorBuilder,
  SeparatorSpacingSize,
  TextDisplayBuilder,
} from 'discord.js';
import { ButtonBuilder } from '@/builders/button.builder';

export const command: ICommandFile = {
  name: 'example components',
  description: 'Components V2 example (containers, sections, galleries)',
  developer: false,
  // IsComponentsV2 replaces `content` and `embeds`: everything goes in `components`
  flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
  execute: async (
    bot: DiscordBot,
    interaction: ChatInputCommandInteraction,
  ): Promise<void> => {
    const container = new ContainerBuilder()
      .setAccentColor(Colors.Blurple)
      .addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
          '## Components V2\nMarkdown text, **anywhere** in the layout.',
        ),
      )
      .addSeparatorComponents(
        new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small),
      )
      .addSectionComponents(
        new SectionBuilder()
          .addTextDisplayComponents(
            new TextDisplayBuilder().setContent(
              'A section puts a button or a thumbnail next to text.',
            ),
          )
          .setButtonAccessory(
            new ButtonBuilder()
              .setLabel('Click me')
              .setStyle(ButtonStyle.Primary)
              .setAction('components-v2-click', async (bot, interaction) => {
                await interaction.reply({
                  content: `Clicked by ${interaction.user}`,
                  flags: MessageFlags.Ephemeral,
                });
              }),
          ),
      )
      .addMediaGalleryComponents(
        new MediaGalleryBuilder().addItems((item) =>
          item.setURL(interaction.user.displayAvatarURL({ size: 256 })),
        ),
      );

    await interaction.reply({ components: [container], flags: command.flags });
  },
};
