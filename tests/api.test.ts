import assert from 'node:assert/strict';
import { it } from 'node:test';
import { ApiClient, waitForApi } from '../src/api/client';
import { parseEnv } from '../src/config/env';
import { inviteUrl } from '../src/config/permissions';
import { findByPrefix } from '../src/utils/prefix';

it('retries /health with growing delays until the API answers', async () => {
  let calls = 0;
  const waits: number[] = [];
  const api = {
    health: async () => {
      calls++;
      if (calls < 4) throw new Error('ECONNREFUSED');
    },
  };
  await waitForApi(
    api,
    () => {},
    async (ms) => {
      waits.push(ms);
    },
  );
  assert.equal(calls, 4);
  assert.deepEqual(waits, [1000, 2000, 4000]);
});

it('sends the API key as x-api-key', async () => {
  let headers: Headers | undefined;
  const fakeFetch = (async (_url: string, init: RequestInit) => {
    headers = new Headers(init.headers);
    return new Response('{"ok":true}', { status: 200 });
  }) as typeof fetch;
  const api = new ApiClient('http://api:3000', 'tak_x', fakeFetch);
  assert.deepEqual(await api.request('/v1/ping'), { ok: true });
  assert.equal(headers?.get('x-api-key'), 'tak_x');
  assert.equal(headers?.get('authorization'), null);
});

it('validates API_URL and API_KEY', () => {
  assert.equal(
    parseEnv({ BOT_TOKEN: 't', API_URL: 'http://api:3000/' }).apiUrl,
    'http://api:3000',
  );
  assert.throws(
    () => parseEnv({ BOT_TOKEN: 't', API_URL: 'api:3000' }),
    /API_URL/,
  );
  assert.throws(
    () => parseEnv({ BOT_TOKEN: 't', API_KEY: 'k' }),
    /API_URL is missing/,
  );
});

it('builds the install link with the permissions', () => {
  const url = new URL(inviteUrl('123', '456'));
  assert.equal(url.searchParams.get('scope'), 'bot applications.commands');
  assert.notEqual(url.searchParams.get('permissions'), '0');
  assert.equal(url.searchParams.get('guild_id'), '456');
});

it('finds the longest matching prefix', () => {
  const prefixes = new Map([
    ['rc:', 'short'],
    ['rc:app:', 'long'],
  ]);
  assert.equal(findByPrefix(prefixes, 'rc:app:accept:1'), 'long');
  assert.equal(findByPrefix(prefixes, 'rc:rules:1'), 'short');
  assert.equal(findByPrefix(prefixes, 'other'), undefined);
});
