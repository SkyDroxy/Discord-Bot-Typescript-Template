import { InteractionContextType, PermissionFlagsBits } from 'discord.js';

export const command: ICommandFile = {
  name: 'simple',
  description: 'Simple command',
  developer: false,
  contexts: [InteractionContextType.Guild],
  defaultMemberPermissions: PermissionFlagsBits.ManageMessages,
  descriptionLocalizations: { fr: 'Commande simple' },
};
