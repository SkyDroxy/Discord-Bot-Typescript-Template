import assert from 'node:assert/strict';
import { it } from 'node:test';
import { checkCooldown } from '../src/utils/cooldown';

it('blocks until the cooldown expires', () => {
  const now = 1_000_000;
  assert.equal(checkCooldown('ping:1', 5, now), 0);
  assert.equal(checkCooldown('ping:1', 5, now + 1000), 4);
  assert.equal(checkCooldown('ping:2', 5, now + 1000), 0, 'per user');
  assert.equal(checkCooldown('ping:1', 5, now + 5000), 0, 'expired');
});
