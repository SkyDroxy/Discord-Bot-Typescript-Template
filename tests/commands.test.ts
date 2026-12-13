import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { buildCommands } from '../src/handlers/commands.handler';

describe('buildCommands (fixtures)', async () => {
  const { files, body } = await buildCommands('../tests/fixtures/commands');
  const byName = (name: string): any =>
    body.find((command: any) => command.name === name);

  it('keys command files by their full name', () => {
    assert.deepEqual([...files.keys()].sort(), [
      'Some Menu',
      'parent child',
      'parent group leaf',
      'parent group other',
      'simple',
    ]);
  });

  it('builds a simple command with its settings', () => {
    const simple = byName('simple');
    assert.equal(simple.description, 'Simple command');
    assert.deepEqual(simple.contexts, [0]);
    assert.equal(simple.default_member_permissions, '8192');
    assert.deepEqual(simple.description_localizations, {
      fr: 'Commande simple',
    });
  });

  it('merges subcommands and groups under one parent', () => {
    const parent = byName('parent');
    const child = parent.options.find((o: any) => o.name === 'child');
    const group = parent.options.find((o: any) => o.name === 'group');
    assert.equal(child.type, 1);
    assert.deepEqual(child.name_localizations, { fr: 'enfant' });
    assert.equal(group.type, 2);
    assert.deepEqual(group.options.map((o: any) => o.name).sort(), [
      'leaf',
      'other',
    ]);
  });

  it('sends context menus without description or options', () => {
    const menu = byName('Some Menu');
    assert.equal(menu.type, 2);
    assert.equal(menu.description, undefined);
    assert.equal(menu.options, undefined);
  });
});

describe('buildCommands (src/commands)', async () => {
  const { body } = await buildCommands();
  const options = (command: any): any[] =>
    (command.options ?? []).flatMap((o: any) => [o, ...options(o)]);

  it('only produces payloads Discord accepts', () => {
    const names = new Set<string>();
    for (const command of body as any[]) {
      assert.ok(!names.has(command.name), `duplicate ${command.name}`);
      names.add(command.name);
      if (command.type === 1) {
        assert.match(command.name, /^[-_\p{L}\p{N}]{1,32}$/u);
        assert.ok(
          command.description.length >= 1 && command.description.length <= 100,
        );
      } else {
        assert.equal(command.description, undefined, command.name);
      }
      for (const option of options(command)) {
        assert.match(option.name, /^[-_\p{L}\p{N}]{1,32}$/u);
        assert.ok(
          !(option.autocomplete && option.choices),
          `${option.name}: choices + autocomplete`,
        );
      }
    }
  });
});
