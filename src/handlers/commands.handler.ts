import type { DiscordBot } from '@client/discord.bot';
import { loadFiles } from '@utils/files.loader';
import Table from 'cli-table3';
import {
  ApplicationCommandOptionType,
  ApplicationCommandType,
  Collection,
} from 'discord.js';
import { CommandBuilder } from '../builders/command.builder';

export interface BuiltCommands {
  /** Command files keyed by full name ("example autocomplete") */
  files: Collection<string, ICommandFile>;
  /** Payload for the Discord API (PUT application commands) */
  body: object[];
  /** Top-level command name -> module, for commands a server can turn off */
  modules: Map<string, string>;
  table: string;
}

/** Turns a command file into a subcommand option, with its translations. */
function toSubCommand(name: string, file: ICommandFile): ICommandOption {
  return {
    name,
    description: file.description,
    options: file.options,
    type: ApplicationCommandOptionType.Subcommand,
    name_localizations: file.nameLocalizations,
    description_localizations: file.descriptionLocalizations,
  };
}

/** Loads every command file (folder relative to src/) and builds the API payload. */
export async function buildCommands(
  directory = 'commands',
): Promise<BuiltCommands> {
  const files = new Collection<string, ICommandFile>();
  const builders = new Map<string, CommandBuilder>();
  const modules = new Map<string, string>();
  const table = new Table({
    head: ['Status', 'Command', 'Type'],
    colWidths: [10, 30, 10],
  });

  const commandModules = await Promise.all(
    (await loadFiles(directory)).map((file) => import(file)),
  );

  for (const commandModule of commandModules) {
    const commandFile: ICommandFile = commandModule.command;
    if (!commandFile?.name) continue;

    if (files.has(commandFile.name)) {
      throw new Error(`Duplicate command name: "${commandFile.name}"`);
    }
    files.set(commandFile.name, commandFile);
    table.push(['✅', commandFile.name, commandFile.type ?? 1]);
    const topLevel =
      commandFile.type === ApplicationCommandType.User ||
      commandFile.type === ApplicationCommandType.Message
        ? commandFile.name
        : commandFile.name.split(' ')[0].trim();
    if (commandFile.module) modules.set(topLevel, commandFile.module);

    // Context menu names can contain spaces: the full name is the key
    if (
      commandFile.type === ApplicationCommandType.User ||
      commandFile.type === ApplicationCommandType.Message
    ) {
      builders.set(
        commandFile.name,
        new CommandBuilder()
          .setName(commandFile.name)
          .setType(commandFile.type)
          .setSettings(commandFile)
          .setLocalizations(commandFile.nameLocalizations),
      );
      continue;
    }

    const [mainCommand, subCommandGroup, subCommand] = commandFile.name
      .split(' ')
      .map((element) => element.trim());
    const existing = builders.get(mainCommand);
    const command =
      existing?.getType() === ApplicationCommandType.ChatInput
        ? existing
        : new CommandBuilder().setName(mainCommand).setDescription(mainCommand);
    command.setSettings(commandFile);

    if (subCommandGroup && subCommand) {
      if (!command.hasSubCommandGroup(subCommandGroup)) {
        command.addOption({
          name: subCommandGroup,
          description: subCommandGroup,
          type: ApplicationCommandOptionType.SubcommandGroup,
          options: [],
        });
      }
      command
        .getSubCommandGroup(subCommandGroup)
        .options.push(toSubCommand(subCommand, commandFile));
    } else if (subCommandGroup) {
      command.addOption(toSubCommand(subCommandGroup, commandFile));
    } else {
      command
        .setOptions(commandFile.options ?? [])
        .setDescription(commandFile.description)
        .setLocalizations(
          commandFile.nameLocalizations,
          commandFile.descriptionLocalizations,
        );
    }

    builders.set(mainCommand, command);
  }

  return {
    files,
    body: [...builders.values()].map((builder) => builder.toJSON()),
    modules,
    table: table.toString(),
  };
}

/**
 * Loads the commands into the bot. Registering them with Discord: `npm run deploy` locally,
 * and the bot itself at startup in production (src/handlers/sync.ts).
 */
export async function handleCommands(bot: DiscordBot) {
  const { files, table } = await buildCommands();
  bot.commands = files;
  bot.logger.log(table);
}
