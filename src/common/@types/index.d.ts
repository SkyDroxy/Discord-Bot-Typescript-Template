import { DiscordBot } from '@client/discord.bot';
import {
  ApplicationCommandOptionType,
  ApplicationCommandType,
  ApplicationIntegrationType,
  Attachment,
  AutocompleteInteraction,
  ChatInputCommandInteraction,
  GuildBasedChannel,
  GuildMember,
  InteractionContextType,
  InteractionReplyOptions,
  LabelBuilder,
  LocalizationMap,
  Message,
  MessageContextMenuCommandInteraction,
  ModalSubmitInteraction,
  PermissionResolvable,
  Role,
  TextDisplayBuilder,
  User,
  UserContextMenuCommandInteraction,
} from 'discord.js';

declare global {
  /**
   * Discord Event Interface
   */
  interface IEvent {
    name: string;
    once: boolean;
    execute: (bot: DiscordBot, ...args: any[]) => Promise<any>;
  }

  /**
   * Discord CommandFile Interface
   */
  interface ICommandFile {
    name: string;
    description: string;
    options?: ICommandOption[];
    /** ChatInput (default), User or Message context menu */
    type?: ApplicationCommandType;
    developer: boolean;
    flags?: InteractionReplyOptions['flags'];
    /** Top-level command only: where the command can be used (guild, bot DM, private channels) */
    contexts?: InteractionContextType[];
    /** Top-level command only: guild install, user install, or both */
    integrationTypes?: ApplicationIntegrationType[];
    /** Top-level command only: permissions a member needs to see the command */
    defaultMemberPermissions?: PermissionResolvable;
    nsfw?: boolean;
    /**
     * Module a server can turn off (e.g. 'games'). The whole top-level command is then
     * registered per server, only where `isModuleEnabled` (src/config/modules.ts) says yes.
     */
    module?: string;
    /** Seconds a user must wait between two uses (developers are exempt) */
    cooldown?: number;
    /** Translations of the last part of the name, e.g. `{ fr: 'infos' }` */
    nameLocalizations?: LocalizationMap;
    descriptionLocalizations?: LocalizationMap;
    execute?: (
      bot: DiscordBot,
      interaction:
        | ChatInputCommandInteraction
        | UserContextMenuCommandInteraction
        | MessageContextMenuCommandInteraction,
      args?: IInteractionArg[],
    ) => Promise<any>;
    /** Called for options declared with `.setAutocomplete(true)` */
    autocomplete?: (
      bot: DiscordBot,
      interaction: AutocompleteInteraction,
    ) => Promise<any>;
  }

  /**
   * Discord ModalFile Interface
   */
  interface IModal {
    customId: string;
    title: string;
    developer: boolean;
    ephemeral: boolean;
    /** Labels wrap a text input, select menu or file upload; text displays show static text */
    components: (LabelBuilder | TextDisplayBuilder)[];
    execute?: (
      bot: DiscordBot,
      interaction: ModalSubmitInteraction,
    ) => Promise<any>;
  }

  /**
   * Discord Command Interface (sent to the Discord API)
   */
  interface ICommand {
    name: string;
    description: string;
    type?: ApplicationCommandType;
    options?: ICommandOption[];
    contexts?: InteractionContextType[];
    integration_types?: ApplicationIntegrationType[];
    default_member_permissions?: string | null;
    nsfw?: boolean;
    name_localizations?: LocalizationMap;
    description_localizations?: LocalizationMap;
  }

  /**
   * Discord CommandOptionChoice Interface
   */
  interface ICommandOptionChoice {
    name: string;
    value: string | number;
  }

  /**
   * Discord CommandOption Interface
   */
  interface ICommandOption {
    name: string;
    description: string;
    type: ApplicationCommandOptionType;
    required?: boolean;
    autocomplete?: boolean;
    name_localizations?: LocalizationMap;
    description_localizations?: LocalizationMap;
    choices?: ICommandOptionChoice[];
    options?: ICommandOption[];
    /** Integer and Number options */
    min_value?: number;
    max_value?: number;
    /** String options */
    min_length?: number;
    max_length?: number;
  }

  /**
   * Discord InteractionArg Interface
   */
  interface IInteractionArg {
    name: string;
    type: ApplicationCommandOptionType;
    value?: any;
    attachment?: Attachment;
    role?: Role;
    user?: User;
    member?: GuildMember;
    message?: Message<boolean>;
    autocomplete?: boolean;
    channel?: GuildBasedChannel;
    focused?: boolean;
  }
}
