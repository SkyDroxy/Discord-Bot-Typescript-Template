import type { DiscordBot } from '@client/discord.bot';
import { loadFiles } from '@utils/files.loader';
import Table from 'cli-table3';
import { ModalBuilder } from 'discord.js';

export async function handleModals(bot: DiscordBot) {
  bot.modals.clear();

  const table = new Table({
    head: ['Status', 'Modal'],
    colWidths: [10, 30],
  });
  const modals = await loadFiles('modals');

  const promiseMap = modals.map(async (value: string) => {
    const modalModule = await import(value);
    const modal: IModal = modalModule.modal;
    bot.modals.set(modal.customId, {
      builder: new ModalBuilder({
        custom_id: modal.customId,
        title: modal.title,
        components: modal.components.map((component) => component.toJSON()),
      }),
      file: modal,
    });
    table.push(['🟩', modal.customId]);
  });

  await Promise.all(promiseMap);
  bot.logger.log(table.toString());
  return;
}
