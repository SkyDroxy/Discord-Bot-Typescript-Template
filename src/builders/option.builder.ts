import { ApplicationCommandOptionType, type LocalizationMap } from 'discord.js';

export class OptionBuilder {
  private option: ICommandOption;

  constructor() {
    this.option = {
      name: '',
      description: '',
      type: ApplicationCommandOptionType.String,
      required: false,
      options: [],
      choices: [],
    };
  }

  public setName(name: string): OptionBuilder {
    this.option.name = name;
    return this;
  }

  public setDescription(description: string): OptionBuilder {
    this.option.description = description;
    return this;
  }

  /** e.g. `{ fr: 'fruit' }` - see the Locale enum of discord.js */
  public setNameLocalizations(names: LocalizationMap): OptionBuilder {
    this.option.name_localizations = names;
    return this;
  }

  public setDescriptionLocalizations(
    descriptions: LocalizationMap,
  ): OptionBuilder {
    this.option.description_localizations = descriptions;
    return this;
  }

  public setType(type: ApplicationCommandOptionType): OptionBuilder {
    this.option.type = type;
    return this;
  }

  public setRequired(required: boolean): OptionBuilder {
    this.option.required = required;
    return this;
  }

  /** Handle suggestions in the command file's `autocomplete` function (incompatible with choices) */
  public setAutocomplete(autocomplete: boolean): OptionBuilder {
    this.option.autocomplete = autocomplete;
    return this;
  }

  /** Integer and Number options: smallest and largest value accepted by Discord */
  public setMinValue(min: number): OptionBuilder {
    this.option.min_value = min;
    return this;
  }

  public setMaxValue(max: number): OptionBuilder {
    this.option.max_value = max;
    return this;
  }

  /** String options: length limits (0 to 6000) */
  public setMinLength(min: number): OptionBuilder {
    this.option.min_length = min;
    return this;
  }

  public setMaxLength(max: number): OptionBuilder {
    this.option.max_length = max;
    return this;
  }

  public addOption(option: ICommandOption): OptionBuilder {
    this.option.options.push(option);
    return this;
  }

  public setOptions(options: ICommandOption[]): OptionBuilder {
    this.option.options = options;
    return this;
  }

  public addChoice(choice: ICommandOptionChoice): OptionBuilder {
    this.option.choices.push(choice);
    return this;
  }

  public build(): ICommandOption {
    if (this.option.type === ApplicationCommandOptionType.SubcommandGroup) {
      delete this.option.required;
      delete this.option.choices;
    }
    // Discord rejects `choices` (even empty) alongside autocomplete
    if (!this.option.choices?.length) delete this.option.choices;
    if (!this.option.options?.length) delete this.option.options;
    return this.option;
  }
}
