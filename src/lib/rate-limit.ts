interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const MAX_FAILED_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes

const globalForRateLimit = globalThis as unknown as {
  loginRateLimitStore?: Map<string, RateLimitEntry>;
};

const store =
  globalForRateLimit.loginRateLimitStore ?? new Map<string, RateLimitEntry>();

if (process.env.NODE_ENV !== "production") {
  globalForRateLimit.loginRateLimitStore = store;
}

function getActiveEntry(key: string, now: number): RateLimitEntry | null {
  const entry = store.get(key);
  if (!entry) return null;
  if (now >= entry.resetAt) {
    store.delete(key);
    return null;
  }
  return entry;
}

/**
 * Checks whether any of the provided keys (e.g., IP and username) has exceeded
 * the maximum failed login attempts within the 15-minute window.
 */
export function checkLoginRateLimit(keys: string[]): {
  allowed: boolean;
  retryAfterSeconds: number;
} {
  const now = Date.now();
  let maxRetryMs = 0;

  for (const key of keys) {
    const entry = getActiveEntry(key, now);
    if (entry && entry.count >= MAX_FAILED_ATTEMPTS) {
      maxRetryMs = Math.max(maxRetryMs, entry.resetAt - now);
    }
  }

  if (maxRetryMs > 0) {
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil(maxRetryMs / 1000),
    };
  }

  return { allowed: true, retryAfterSeconds: 0 };
}

/**
 * Records a failed login attempt for each key.
 */
export function recordFailedLoginAttempt(keys: string[]): void {
  const now = Date.now();
  for (const key of keys) {
    const existing = getActiveEntry(key, now);
    if (!existing) {
      store.set(key, { count: 1, resetAt: now + WINDOW_MS });
    } else {
      existing.count += 1;
    }
  }
}

/**
 * Clears failed login counters on successful authentication.
 */
export function clearLoginRateLimit(keys: string[]): void {
  for (const key of keys) {
    store.delete(key);
  }
}
