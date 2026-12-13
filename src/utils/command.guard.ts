import type { DiscordBot } from '@client/discord.bot';
import type { RepliableInteraction } from 'discord.js';
import { checkCooldown } from './cooldown';
import { replyEphemeral } from './reply';

/** Checks that the command exists, the user may run it and is not on cooldown. Replies and returns false otherwise. */
export async function guardCommand(
  bot: DiscordBot,
  interaction: RepliableInteraction,
  command: ICommandFile | undefined,
): Promise<boolean> {
  if (!command) {
    await replyEphemeral(
      interaction,
      'This command does not exist or is outdated.',
    );
    return false;
  }

  const isDeveloper = bot.isDeveloper(interaction.user.id);
  if (command.developer && !isDeveloper) {
    await replyEphemeral(
      interaction,
      'You do not have access to this command.',
    );
    return false;
  }

  if (command.cooldown && !isDeveloper) {
    const left = checkCooldown(
      `${command.name}:${interaction.user.id}`,
      command.cooldown,
    );
    if (left) {
      const until = Math.floor(Date.now() / 1000) + left;
      await replyEphemeral(
        interaction,
        `You can use this command again <t:${until}:R>.`,
      );
      return false;
    }
  }
  return true;
}
