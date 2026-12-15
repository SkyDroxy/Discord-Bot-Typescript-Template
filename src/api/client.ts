import { getEnv } from '@/config/env';

/**
 * Minimal client for your project's API (API_URL, API_KEY). On BaseBrick, use the internal
 * address of the API app: API_URL=http://<api app name>:3000 (no proxy, no Internet).
 * Add one method per route your bot needs, on top of `request`.
 */
export class ApiClient {
  constructor(
    readonly baseUrl: string,
    private readonly apiKey?: string,
    private readonly fetchImpl: typeof fetch = fetch,
  ) {}

  /** Calls `path` (e.g. "/v1/items") with the API key; throws on a non-2xx answer. */
  async request<T = unknown>(path: string, init: RequestInit = {}): Promise<T> {
    const headers = new Headers(init.headers);
    // bsb-api-template reads API keys from x-api-key (a Bearer header is an identity token).
    if (this.apiKey) headers.set('x-api-key', this.apiKey);
    if (init.body && !headers.has('content-type'))
      headers.set('content-type', 'application/json');
    const res = await this.fetchImpl(`${this.baseUrl}${path}`, {
      ...init,
      headers,
      signal: init.signal ?? AbortSignal.timeout(10_000),
    });
    if (!res.ok)
      throw new Error(`${init.method ?? 'GET'} ${path}: HTTP ${res.status}`);
    return (res.status === 204 ? undefined : await res.json()) as T;
  }

  /** Resolves when GET /health answers 2xx. */
  async health(): Promise<void> {
    const res = await this.fetchImpl(`${this.baseUrl}/health`, {
      signal: AbortSignal.timeout(5_000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
  }
}

const sleep = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms).unref());

/**
 * Waits for the API after a cold start (the bot often starts before it): retries /health
 * after 1, 2, 4, 8 and 15 s, then every 30 s, and never gives up. `onRetry` is told each failure.
 */
export async function waitForApi(
  api: Pick<ApiClient, 'health'>,
  onRetry: (error: Error, nextDelayMs: number) => void = () => {},
  wait: (ms: number) => Promise<void> = sleep,
): Promise<void> {
  const delays = [1_000, 2_000, 4_000, 8_000, 15_000];
  for (let attempt = 0; ; attempt++) {
    try {
      return await api.health();
    } catch (error) {
      const delay = delays[attempt] ?? 30_000;
      onRetry(error as Error, delay);
      await wait(delay);
    }
  }
}

let client: ApiClient | null | undefined;

/** The API client, or null when API_URL is not set. */
export function getApi(): ApiClient | null {
  if (client === undefined) {
    const { apiUrl, apiKey } = getEnv();
    client = apiUrl ? new ApiClient(apiUrl, apiKey) : null;
  }
  return client;
}
