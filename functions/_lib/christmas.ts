export interface D1Statement {
  bind(...values: unknown[]): D1Statement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
  run(): Promise<{ meta?: { changes?: number } }>;
}

export interface D1Database {
  prepare(query: string): D1Statement;
}

export interface ChristmasEnv {
  TREE_DB?: D1Database;
  TREE_RATE_LIMIT_SECRET?: string;
  TREE_OWNER_TOKEN?: string;
  TREE_NAME?: string;
}

export interface PagesContext {
  request: Request;
  env: ChristmasEnv;
  params: Record<string, string | undefined>;
}

export const json = (body: unknown, status = 200) => Response.json(body, {
  status,
  headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
});

export function configured(env: ChristmasEnv): env is ChristmasEnv & { TREE_DB: D1Database; TREE_RATE_LIMIT_SECRET: string; TREE_OWNER_TOKEN: string } {
  return Boolean(env.TREE_DB && env.TREE_RATE_LIMIT_SECRET && env.TREE_OWNER_TOKEN && env.TREE_OWNER_TOKEN.length >= 32);
}

export async function sha256(value: string) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

export async function rateFingerprint(request: Request, scope: string, secret: string) {
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`${scope}:${ip}`));
  return [...new Uint8Array(signature)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

export async function checkRateLimit(db: D1Database, request: Request, scope: string, action: string, max: number, secret: string) {
  const fingerprint = await rateFingerprint(request, scope, secret);
  const row = await db.prepare("SELECT COUNT(*) AS total FROM christmas_rate_limits WHERE fingerprint = ? AND action = ? AND created_at > strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-1 hour')")
    .bind(fingerprint, action).first<{ total: number }>();
  if ((row?.total ?? 0) >= max) return false;
  await db.prepare('INSERT INTO christmas_rate_limits (fingerprint, action) VALUES (?, ?)').bind(fingerprint, action).run();
  await db.prepare("DELETE FROM christmas_rate_limits WHERE created_at < strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-2 days')").run();
  return true;
}

export async function ownerAuthorized(db: D1Database, slug: string, request: Request) {
  if (slug !== 'main') return false;
  const token = request.headers.get('Authorization')?.match(/^Bearer\s+(.+)$/i)?.[1] ?? '';
  if (!token || token.length > 128) return false;
  const row = await db.prepare('SELECT owner_hash FROM christmas_trees WHERE slug = ?').bind(slug).first<{ owner_hash: string }>();
  if (!row) return false;
  const actual = await sha256(token);
  if (actual.length !== row.owner_hash.length) return false;
  let diff = 0;
  for (let i = 0; i < actual.length; i++) diff |= actual.charCodeAt(i) ^ row.owner_hash.charCodeAt(i);
  return diff === 0;
}

export function sameOrigin(request: Request) {
  const origin = request.headers.get('Origin');
  return !origin || new URL(origin).origin === new URL(request.url).origin;
}

export function cleanText(value: unknown, max: number) {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);
}

