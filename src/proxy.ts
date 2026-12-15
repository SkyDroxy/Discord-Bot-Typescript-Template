import { globalAgent } from 'node:https';
import { createRequire } from 'node:module';

// Hosts such as BaseBrick only reach the Internet through an egress proxy (HTTPS_PROXY).
// NODE_USE_ENV_PROXY=1 (set by the Docker image) sends fetch, the discord.js REST client (undici)
// and https.globalAgent through it, but not the gateway WebSocket: `ws` opens its own connection.
// Give it the global agent. Must be imported before discord.js: @discordjs/ws reads
// ws.WebSocket when it loads. Without a proxy, this file does nothing.
if (
  process.env.NODE_USE_ENV_PROXY === '1' &&
  (process.env.HTTPS_PROXY || process.env.https_proxy)
) {
  const from = (path: string) => createRequire(path);
  const discord = from(import.meta.url).resolve('discord.js');
  const gateway = from(discord).resolve('@discordjs/ws');
  const ws = from(gateway)('ws') as {
    WebSocket: new (url: string, ...rest: unknown[]) => object;
  };
  const Base = ws.WebSocket;
  ws.WebSocket = class extends Base {
    constructor(url: string, protocols?: unknown, options?: object) {
      super(url, protocols, { agent: globalAgent, ...options });
    }
  };
}
