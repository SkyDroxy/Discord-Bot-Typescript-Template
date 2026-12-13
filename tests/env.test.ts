import assert from 'node:assert/strict';
import { it } from 'node:test';
import { parseEnv } from '../src/config/env';

const id = '123456789012345678';

it('parses a valid environment', () => {
  assert.deepEqual(
    parseEnv({ BOT_TOKEN: 'abc', DEVS_ID: `${id}, ${id}`, DEV_GUILD_ID: '' }),
    { botToken: 'abc', devIds: [id, id], devGuildId: undefined },
  );
});

it('lists every problem at once', () => {
  assert.throws(
    () =>
      parseEnv({
        BOT_TOKEN: 'your_bot_token',
        DEVS_ID: 'me',
        DEV_GUILD_ID: 'x',
      }),
    (error: Error) =>
      error.message.includes('BOT_TOKEN') &&
      error.message.includes('DEVS_ID') &&
      error.message.includes('DEV_GUILD_ID'),
  );
});

it('strips quotes kept by docker run --env-file', () => {
  assert.deepEqual(parseEnv({ BOT_TOKEN: '"abc"', DEVS_ID: `"${id}"` }), {
    botToken: 'abc',
    devIds: [id],
    devGuildId: undefined,
  });
});
