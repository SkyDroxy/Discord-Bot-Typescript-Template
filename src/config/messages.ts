/**
 * Every message the template itself sends to users, in one place: translate them here
 * (e.g. in French) instead of in the event files.
 */
export const messages = {
  commandError: 'There was an error while executing this command!',
  commandUnknown: 'This command does not exist or is outdated.',
  commandForbidden: 'You do not have access to this command.',
  cooldown: (until: number) => `You can use this command again <t:${until}:R>.`,
  actionError: 'There was an error executing this action.',
  modalForbidden: 'You do not have access to this modal.',
  modalError: 'There was an error while submitting this modal!',
  menuExpired: 'This menu has expired, run the command again.',
};
