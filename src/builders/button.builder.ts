import { DiscordBot } from '@client/discord.bot';
import {
  type ButtonInteraction,
  ButtonBuilder as DiscordButtonBuilder,
} from 'discord.js';

export class ButtonBuilder extends DiscordButtonBuilder {
  public setAction(
    actionId: string,
    action: (bot: DiscordBot, interaction: ButtonInteraction) => Promise<void>,
  ): this {
    this.setCustomId(actionId);
    DiscordBot.getInstance().buttonActions.set(actionId, { execute: action });
    return this;
  }
}
