import type { DiscordBot } from '@client/discord.bot';
import { guardCommand } from '@utils/command.guard';
import { replyEphemeral } from '@utils/reply';
import type { ChatInputCommandInteraction } from 'discord.js';

export const event: IEvent = {
  name: 'chatInputInteractionCreate',
  once: false,
  execute: async (
    bot: DiscordBot,
    interaction: ChatInputCommandInteraction,
  ) => {
    bot.logger.info(`${interaction.commandName} command provided`);

    bot.currentUser = interaction.user;

    const commandName = interaction.commandName;
    const subCommandGroupName = interaction.options.getSubcommandGroup(false);
    const subCommand = interaction.options.getSubcommand(false);

    let commandFullName = commandName;
    if (subCommandGroupName && subCommand) {
      commandFullName += ` ${subCommandGroupName} ${subCommand}`;
    } else if (subCommand) {
      commandFullName += ` ${subCommand}`;
    }

    const command = bot.commands.get(commandFullName);
    bot.currentUsedCommand = command;

    const args = command?.options
      ? command.options.map(
          (option) => interaction.options.get(option.name) as IInteractionArg,
        )
      : [];

    if (!(await guardCommand(bot, interaction, command))) return;

    try {
      await command.execute(bot, interaction, args);
    } catch (error) {
      bot.logger.error(error);
      await replyEphemeral(
        interaction,
        'There was an error while executing this command!',
      );
    }
  },
};
