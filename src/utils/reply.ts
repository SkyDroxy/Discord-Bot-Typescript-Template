import { MessageFlags, type RepliableInteraction } from 'discord.js';

/** Sends an ephemeral message, as a reply or a follow-up depending on the interaction state. */
export async function replyEphemeral(
  interaction: RepliableInteraction,
  content: string,
): Promise<void> {
  const options = { content, flags: MessageFlags.Ephemeral } as const;
  if (interaction.replied || interaction.deferred) {
    await interaction.followUp(options);
  } else {
    await interaction.reply(options);
  }
}

/**
 * For a button or select menu with no registered action. Collectors created by commands
 * answer those themselves, so wait: if nobody answered after `delayMs` (bot restarted,
 * collector ended), tell the user the menu expired.
 */
export function expireUnlessHandled(
  interaction: RepliableInteraction,
  delayMs = 2000,
): void {
  setTimeout(() => {
    if (interaction.replied || interaction.deferred) return;
    replyEphemeral(
      interaction,
      'This menu has expired, run the command again.',
    ).catch(() => {});
  }, delayMs).unref();
}
