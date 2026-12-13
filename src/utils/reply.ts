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
