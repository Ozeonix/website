/**
 * Two-tier Hybrid Cache & Distributed Rate Limiter (Server-Only)
 *
 * - L1: Strictly memory-bounded in-process LRU Map (max entries + max heap bytes)
 * - L2: Optional Upstash Redis REST HTTP API (Cloudflare Workers / Vercel / Node compatible)
 *
 * Gracefully degrades to bounded L1 when UPSTASH_REDIS_REST_URL / TOKEN are unset or unreachable.
 */

export interface CacheStats {
  entries: number;
  bytes: number;
  maxEntries: number;
  maxBytes: number;
  redisEnabled: boolean;
}

type L1Entry = {
  value: string;
  bytes: number;
  expiresAt: number;
};

const MAX_L1_ENTRIES = 200;
const MAX_L1_ENTRY_BYTES = 192 * 1024; // 192 KB max per cached item
const MAX_L1_TOTAL_BYTES = 4 * 1024 * 1024; // 4 MB strict isolate memory ceiling
const REDIS_TIMEOUT_MS = 800;

const l1Store = new Map<string, L1Entry>();
let l1TotalBytes = 0;

function byteLength(str: string): number {
  if (typeof TextEncoder !== "undefined") {
    return new TextEncoder().encode(str).byteLength;
  }
  return str.length * 2;
}

function l1Delete(key: string): void {
  const existing = l1Store.get(key);
  if (!existing) return;
  l1TotalBytes = Math.max(0, l1TotalBytes - existing.bytes);
  l1Store.delete(key);
}

function l1SweepExpired(now = Date.now()): void {
  for (const [key, entry] of l1Store) {
    if (entry.expiresAt <= now) {
      l1Delete(key);
    }
  }
}

export function l1Get(key: string): string | null {
  const entry = l1Store.get(key);
  if (!entry) return null;
  if (entry.expiresAt <= Date.now()) {
    l1Delete(key);
    return null;
  }
  // Refresh LRU recency
  l1Store.delete(key);
  l1Store.set(key, entry);
  return entry.value;
}

export function l1Set(key: string, value: string, ttlSeconds: number): void {
  if (ttlSeconds <= 0) return;
  const bytes = byteLength(value);
  if (bytes > MAX_L1_ENTRY_BYTES) return;

  l1Delete(key);
  const now = Date.now();
  if (l1Store.size >= MAX_L1_ENTRIES || l1TotalBytes + bytes > MAX_L1_TOTAL_BYTES) {
    l1SweepExpired(now);
  }

  while (
    (l1Store.size >= MAX_L1_ENTRIES || l1TotalBytes + bytes > MAX_L1_TOTAL_BYTES) &&
    l1Store.size > 0
  ) {
    const oldestKey = l1Store.keys().next().value;
    if (!oldestKey) break;
    l1Delete(oldestKey);
  }

  l1Store.set(key, {
    value,
    bytes,
    expiresAt: now + ttlSeconds * 1000,
  });
  l1TotalBytes += bytes;
}

function getRedisCredentials(): { url: string; token: string } | null {
  const url = process.env["UPSTASH_REDIS_REST_URL"]?.replace(/\/+$/, "");
  const token = process.env["UPSTASH_REDIS_REST_TOKEN"];
  if (!url || !token) return null;
  return { url, token };
}

async function redisCommand<T = unknown>(command: (string | number)[]): Promise<T | null> {
  const creds = getRedisCredentials();
  if (!creds) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REDIS_TIMEOUT_MS);

  try {
    const res = await fetch(creds.url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${creds.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(command),
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const payload = (await res.json()) as { result?: T; error?: string };
    if (payload.error !== undefined) return null;
    return payload.result ?? null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function cacheGet(key: string): Promise<string | null> {
  const local = l1Get(key);
  if (local !== null) return local;

  const remote = await redisCommand<string | null>(["GET", key]);
  if (typeof remote === "string") {
    l1Set(key, remote, 60);
    return remote;
  }
  return null;
}

export async function cacheSet(key: string, value: string, ttlSeconds = 300): Promise<void> {
  l1Set(key, value, ttlSeconds);
  await redisCommand(["SET", key, value, "EX", Math.max(1, Math.floor(ttlSeconds))]);
}

export async function cacheOrCompute(
  key: string,
  ttlSeconds: number,
  compute: () => Promise<string> | string,
): Promise<{ value: string; hit: boolean }> {
  const cached = await cacheGet(key);
  if (cached !== null) {
    return { value: cached, hit: true };
  }
  const value = await compute();
  await cacheSet(key, value, ttlSeconds);
  return { value, hit: false };
}

/**
 * Distributed sliding/fixed-window rate limit backed by Redis when configured,
 * falling back cleanly to bounded L1 memory counts.
 */
export async function checkRateLimit(
  bucketKey: string,
  maxRequests: number,
  windowSeconds: number,
): Promise<{ allowed: boolean; remaining: number }> {
  const creds = getRedisCredentials();
  if (creds) {
    const count = await redisCommand<number>(["INCR", bucketKey]);
    if (typeof count === "number") {
      if (count === 1) {
        await redisCommand(["EXPIRE", bucketKey, windowSeconds]);
      }
      return {
        allowed: count <= maxRequests,
        remaining: Math.max(0, maxRequests - count),
      };
    }
  }

  const raw = l1Get(bucketKey);
  const current = raw ? Number.parseInt(raw, 10) || 0 : 0;
  const next = current + 1;
  l1Set(bucketKey, String(next), windowSeconds);
  return {
    allowed: next <= maxRequests,
    remaining: Math.max(0, maxRequests - next),
  };
}

export function getCacheStats(): CacheStats {
  return {
    entries: l1Store.size,
    bytes: l1TotalBytes,
    maxEntries: MAX_L1_ENTRIES,
    maxBytes: MAX_L1_TOTAL_BYTES,
    redisEnabled: getRedisCredentials() !== null,
  };
}

export function clearL1Cache(): void {
  l1Store.clear();
  l1TotalBytes = 0;
}
