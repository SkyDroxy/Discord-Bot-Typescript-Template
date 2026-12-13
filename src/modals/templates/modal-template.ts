import type { DiscordBot } from '@client/discord.bot';
import {
  FileUploadBuilder,
  LabelBuilder,
  MessageFlags,
  type ModalSubmitInteraction,
  StringSelectMenuBuilder,
  TextDisplayBuilder,
  TextInputBuilder,
  TextInputStyle,
} from 'discord.js';

export const modal: IModal = {
  customId: 'modalTemplate',
  title: 'Modal Template',
  developer: false,
  ephemeral: true,
  components: [
    new TextDisplayBuilder().setContent('Fill in the form below.'),
    new LabelBuilder()
      .setLabel('Name')
      .setTextInputComponent(
        new TextInputBuilder()
          .setCustomId('name')
          .setRequired(true)
          .setPlaceholder('Modal')
          .setMinLength(1)
          .setMaxLength(25)
          .setStyle(TextInputStyle.Short),
      ),
    new LabelBuilder()
      .setLabel('Description')
      .setDescription('Optional')
      .setTextInputComponent(
        new TextInputBuilder()
          .setCustomId('description')
          .setRequired(false)
          .setMaxLength(255)
          .setStyle(TextInputStyle.Paragraph),
      ),
    new LabelBuilder()
      .setLabel('Category')
      .setStringSelectMenuComponent(
        new StringSelectMenuBuilder()
          .setCustomId('category')
          .addOptions(
            { label: 'Bug', value: 'bug' },
            { label: 'Suggestion', value: 'suggestion' },
          ),
      ),
    new LabelBuilder()
      .setLabel('Attachment')
      .setFileUploadComponent(
        new FileUploadBuilder().setCustomId('file').setRequired(false),
      ),
  ],
  execute: async (
    bot: DiscordBot,
    interaction: ModalSubmitInteraction,
  ): Promise<void> => {
    const { fields } = interaction;
    const files = fields.getUploadedFiles('file');
    await interaction.reply({
      content: [
        `Name: ${fields.getTextInputValue('name')}`,
        `Description: ${fields.getTextInputValue('description') || '-'}`,
        `Category: ${fields.getStringSelectValues('category').join(', ')}`,
        `Files: ${files?.map((file) => file.name).join(', ') || '-'}`,
      ].join('\n'),
      flags: modal.ephemeral ? MessageFlags.Ephemeral : undefined,
    });
  },
};
