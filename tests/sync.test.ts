import assert from 'node:assert/strict';
import { it } from 'node:test';
import { commandsChanged, managed, splitCommands } from '../src/handlers/sync';

const registered = (name: string, same = true) => ({
  name,
  equals: () => same,
});

it('sees no change when Discord already has the same commands', () => {
  assert.equal(
    commandsChanged([registered('ping')], [{ name: 'ping' }]),
    false,
  );
});

it('sees a change: edited, added or removed command', () => {
  assert.equal(
    commandsChanged([registered('ping', false)], [{ name: 'ping' }]),
    true,
  );
  assert.equal(commandsChanged([], [{ name: 'ping' }]), true);
  assert.equal(
    commandsChanged(
      [registered('ping'), registered('old')],
      [{ name: 'ping' }],
    ),
    true,
  );
});

it('keeps module commands out of the global payload', () => {
  const { global, perGuild } = splitCommands({
    body: [{ name: 'ping' }, { name: 'slots' }],
    modules: new Map([['slots', 'games']]),
  });
  assert.deepEqual(global, [{ name: 'ping' }]);
  assert.deepEqual(perGuild, [{ name: 'slots' }]);
});

it('registers by itself only in production without DEV_GUILD_ID', () => {
  const env = { botToken: 't', devIds: [] };
  assert.equal(managed(env, 'production'), true);
  assert.equal(
    managed({ ...env, devGuildId: '123456789012345678' }, 'production'),
    false,
  );
  assert.equal(managed(env, undefined), false);
});
