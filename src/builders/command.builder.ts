import {
  ApplicationCommandOptionType,
  ApplicationCommandType,
  type LocalizationMap,
  PermissionsBitField,
} from 'discord.js';

export class CommandBuilder {
  private command: ICommand;

  constructor() {
    this.command = {
      name: '',
      description: '',
      type: ApplicationCommandType.ChatInput,
      options: [],
    };
  }

  public getName(): string {
    return this.command.name;
  }

  public setName(name: string): CommandBuilder {
    this.command.name = name;
    return this;
  }

  public setDescription(description: string): CommandBuilder {
    this.command.description = description;
    return this;
  }

  public getType(): ApplicationCommandType {
    return this.command.type;
  }

  public setType(type: ApplicationCommandType): CommandBuilder {
    this.command.type = type;
    return this;
  }

  /** Copies the top-level settings (contexts, install types, permissions, nsfw) of a command file */
  public setSettings(file: ICommandFile): CommandBuilder {
    if (file.contexts) this.command.contexts = file.contexts;
    if (file.integrationTypes)
      this.command.integration_types = file.integrationTypes;
    if (file.defaultMemberPermissions !== undefined)
      this.command.default_member_permissions = PermissionsBitField.resolve(
        file.defaultMemberPermissions,
      ).toString();
    if (file.nsfw !== undefined) this.command.nsfw = file.nsfw;
    return this;
  }

  public setLocalizations(
    names?: LocalizationMap,
    descriptions?: LocalizationMap,
  ): CommandBuilder {
    if (names) this.command.name_localizations = names;
    if (descriptions) this.command.description_localizations = descriptions;
    return this;
  }

  public addOption(option: ICommandOption): CommandBuilder {
    this.command.options.push(option);
    return this;
  }

  public setOptions(options: ICommandOption[]): CommandBuilder {
    this.command.options = options;
    return this;
  }

  public hasOption(name: string): boolean {
    return this.command.options.some((option) => option.name === name);
  }

  public hasSubCommandGroup(name: string): boolean {
    return this.command.options.some(
      (option) =>
        option.name === name &&
        option.type === ApplicationCommandOptionType.SubcommandGroup,
    );
  }

  public getSubCommandGroup(name: string): ICommandOption {
    return this.command.options.find(
      (option) =>
        option.name === name &&
        option.type === ApplicationCommandOptionType.SubcommandGroup,
    );
  }

  public getSubCommand(name: string): ICommandOption {
    return this.command.options.find(
      (option) =>
        option.name === name &&
        option.type === ApplicationCommandOptionType.Subcommand,
    );
  }

  public hasSubCommand(name: string): boolean {
    return this.command.options.some(
      (option) =>
        option.name === name &&
        option.type === ApplicationCommandOptionType.Subcommand,
    );
  }

  public getOption(name: string): ICommandOption {
    return this.command.options.find((option) => option.name === name);
  }

  public toJSON(): object {
    const command = { ...this.command };
    if (command.type !== ApplicationCommandType.ChatInput) {
      delete command.options;
      delete command.description;
    }
    return JSON.parse(JSON.stringify(command));
  }

  public build(): ICommand {
    return this.command;
  }
}
