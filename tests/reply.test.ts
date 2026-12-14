import assert from 'node:assert/strict';
import { it, mock } from 'node:test';
import type { RepliableInteraction } from 'discord.js';
import { expireUnlessHandled } from '../src/utils/reply';

function click(replied: boolean) {
  const replies: string[] = [];
  const interaction = {
    replied,
    deferred: false,
    reply: async (o: { content: string }) => {
      replies.push(o.content);
    },
  } as unknown as RepliableInteraction;
  return { interaction, replies };
}

it('lets a collector answer, and says the menu expired otherwise', () => {
  mock.timers.enable({ apis: ['setTimeout'] });
  try {
    const answered = click(false);
    const orphan = click(false);
    expireUnlessHandled(answered.interaction);
    expireUnlessHandled(orphan.interaction);
    (answered.interaction as { replied: boolean }).replied = true;

    mock.timers.tick(1999);
    assert.deepEqual(orphan.replies, []);
    mock.timers.tick(1);
    assert.deepEqual(answered.replies, []);
    assert.deepEqual(orphan.replies, [
      'This menu has expired, run the command again.',
    ]);
  } finally {
    mock.timers.reset();
  }
});
