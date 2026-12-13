import { DiscordBot } from '@client/discord.bot';
import {
  type ChannelSelectMenuInteraction,
  ChannelSelectMenuBuilder as DiscordChannelSelectMenuBuilder,
  MentionableSelectMenuBuilder as DiscordMentionableSelectMenuBuilder,
  RoleSelectMenuBuilder as DiscordRoleSelectMenuBuilder,
  StringSelectMenuBuilder as DiscordStringSelectMenuBuilder,
  UserSelectMenuBuilder as DiscordUserSelectMenuBuilder,
  type MentionableSelectMenuInteraction,
  type RoleSelectMenuInteraction,
  type StringSelectMenuInteraction,
  type UserSelectMenuInteraction,
} from 'discord.js';

export class StringSelectMenuBuilder extends DiscordStringSelectMenuBuilder {
  public setAction(
    actionId: string,
    action: (
      bot: DiscordBot,
      interaction: StringSelectMenuInteraction,
    ) => Promise<void>,
  ): this {
    this.setCustomId(actionId);
    DiscordBot.getInstance().selectMenuActions.set(actionId, {
      execute: action,
    });
    return this;
  }
}

export class UserSelectMenuBuilder extends DiscordUserSelectMenuBuilder {
  public setAction(
    actionId: string,
    action: (
      bot: DiscordBot,
      interaction: UserSelectMenuInteraction,
    ) => Promise<void>,
  ): this {
    this.setCustomId(actionId);
    DiscordBot.getInstance().selectMenuActions.set(actionId, {
      execute: action,
    });
    return this;
  }
}

export class RoleSelectMenuBuilder extends DiscordRoleSelectMenuBuilder {
  public setAction(
    actionId: string,
    action: (
      bot: DiscordBot,
      interaction: RoleSelectMenuInteraction,
    ) => Promise<void>,
  ): this {
    this.setCustomId(actionId);
    DiscordBot.getInstance().selectMenuActions.set(actionId, {
      execute: action,
    });
    return this;
  }
}

export class ChannelSelectMenuBuilder extends DiscordChannelSelectMenuBuilder {
  public setAction(
    actionId: string,
    action: (
      bot: DiscordBot,
      interaction: ChannelSelectMenuInteraction,
    ) => Promise<void>,
  ): this {
    this.setCustomId(actionId);
    DiscordBot.getInstance().selectMenuActions.set(actionId, {
      execute: action,
    });
    return this;
  }
}

export class MentionableSelectMenuBuilder extends DiscordMentionableSelectMenuBuilder {
  public setAction(
    actionId: string,
    action: (
      bot: DiscordBot,
      interaction: MentionableSelectMenuInteraction,
    ) => Promise<void>,
  ): this {
    this.setCustomId(actionId);
    DiscordBot.getInstance().selectMenuActions.set(actionId, {
      execute: action,
    });
    return this;
  }
}
