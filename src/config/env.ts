import { existsSync } from 'node:fs';

export interface Env {
  botToken: string;
  devIds: string[];
  devGuildId?: string;
  /** Your project's API, without a trailing slash (optional, see src/api/client.ts). */
  apiUrl?: string;
  apiKey?: string;
}

const snowflake = /^\d{17,20}$/;

// `docker run --env-file` keeps the quotes of BOT_TOKEN="..."
const unquote = (value = '') => value.trim().replace(/^(['"])(.*)\1$/, '$2');

/** Validates raw environment variables and lists every problem at once. */
export function parseEnv(vars: NodeJS.ProcessEnv): Env {
  const errors: string[] = [];
  const botToken = unquote(vars.BOT_TOKEN);
  const devIds = unquote(vars.DEVS_ID)
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean);
  const devGuildId = unquote(vars.DEV_GUILD_ID) || undefined;
  const apiUrl = unquote(vars.API_URL).replace(/\/+$/, '') || undefined;
  const apiKey = unquote(vars.API_KEY) || undefined;

  if (!botToken || botToken === 'your_bot_token') {
    errors.push('BOT_TOKEN is missing (Developer Portal > Bot > Reset Token)');
  }
  for (const id of devIds) {
    if (!snowflake.test(id))
      errors.push(`DEVS_ID contains an invalid Discord ID: "${id}"`);
  }
  if (devGuildId && !snowflake.test(devGuildId)) {
    errors.push(`DEV_GUILD_ID is not a valid server ID: "${devGuildId}"`);
  }
  if (apiUrl && !/^https?:\/\/[^\s/]+/.test(apiUrl)) {
    errors.push(`API_URL is not an http(s) URL: "${apiUrl}"`);
  }
  if (apiKey && !apiUrl) {
    errors.push('API_KEY is set but API_URL is missing');
  }
  if (errors.length) {
    throw new Error(`Invalid environment (.env):\n- ${errors.join('\n- ')}`);
  }
  return {
    botToken,
    devIds,
    devGuildId,
    ...(apiUrl ? { apiUrl } : {}),
    ...(apiKey ? { apiKey } : {}),
  };
}

let cached: Env | undefined;

/** Loads .env.local then .env (loadEnvFile never overrides, so .env.local wins) and validates once. */
export function getEnv(): Env {
  if (!cached) {
    for (const file of ['.env.local', '.env']) {
      if (existsSync(file)) process.loadEnvFile(file);
    }
    cached = parseEnv(process.env);
  }
  return cached;
}
