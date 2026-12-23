type Entry = { value: string | number; expiresAt: number };

/** In-memory stand-in for the Upstash commands the app and @upstash/ratelimit use. */
export class FakeRedis {
  private entries = new Map<string, Entry>();

  clear() {
    this.entries.clear();
  }

  async get(key: string) {
    const entry = this.entries.get(key);
    if (!entry || entry.expiresAt <= Date.now()) return null;
    return entry.value;
  }

  async set(key: string, value: string | number, options?: { ex?: number }) {
    const expiresAt = options?.ex ? Date.now() + options.ex * 1000 : Infinity;
    this.entries.set(key, { value, expiresAt });
    return "OK";
  }

  async getdel(key: string) {
    const value = this.get(key);
    this.entries.delete(key);
    return value;
  }

  async incr(key: string) {
    return this.add(key, 1);
  }

  async decr(key: string) {
    return this.add(key, -1);
  }

  /** Mirrors the library's sliding window Lua script, the only script the app runs. */
  async eval(_script: string, keys: string[], args: unknown[]) {
    const [currentKey, previousKey] = keys;
    const [limit, now, window, incrementBy] = args.map(Number);
    const elapsed = (now % window) / window;
    const current = this.count(currentKey);
    const previous = Math.floor((1 - elapsed) * this.count(previousKey));

    if (previous + current >= limit) return [-1, limit];
    return [limit - (this.add(currentKey, incrementBy) + previous), limit];
  }

  private count(key: string) {
    return Number(this.entries.get(key)?.value ?? 0);
  }

  private add(key: string, amount: number) {
    const value = this.count(key) + amount;
    this.entries.set(key, { value, expiresAt: Infinity });
    return value;
  }
}
