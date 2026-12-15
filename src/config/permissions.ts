import { PermissionFlagsBits, PermissionsBitField } from 'discord.js';

/**
 * Permissions the bot asks for when it is installed (`npm run invite` prints the link).
 * Add one per feature, with the reason, and remove what you do not use: server owners
 * trust a bot that asks for little. Never Administrator.
 */
export const BOT_PERMISSIONS = new PermissionsBitField([
  PermissionFlagsBits.ViewChannel, // see the channels it answers in
  PermissionFlagsBits.SendMessages, // messages outside interaction replies
  PermissionFlagsBits.EmbedLinks, // embeds in those messages
  PermissionFlagsBits.AttachFiles, // images and files
  PermissionFlagsBits.UseExternalEmojis, // application emojis in messages
  // PermissionFlagsBits.ManageRoles, // give or remove roles (its role must be above them)
]);

/** Install link for a server: bot + slash commands, with BOT_PERMISSIONS. */
export function inviteUrl(applicationId: string, guildId?: string): string {
  const params = new URLSearchParams({
    client_id: applicationId,
    scope: 'bot applications.commands',
    permissions: BOT_PERMISSIONS.bitfield.toString(),
  });
  if (guildId) {
    params.set('guild_id', guildId);
    params.set('disable_guild_select', 'true');
  }
  return `https://discord.com/oauth2/authorize?${params}`;
}
