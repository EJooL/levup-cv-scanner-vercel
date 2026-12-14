// Rate-limit per-IP + backstop kuota AI harian, untuk melindungi endpoint LLM
// dari abuse / pembakaran kuota.
//
// Penghitung disimpan di store BERSAMA (Upstash/Vercel KV) bila terkonfigurasi,
// agar KETAT di serverless (bertahan lintas instance). Kalau KV belum diset,
// otomatis fallback ke penghitung in-memory — cukup untuk dev / satu instance.
// Antarmuka async ini dibuat agar route tidak perlu tahu backend-nya.

import { incrWithTtl } from "./kv";

const WINDOW_SEC = 10 * 60; // 10 menit
const MAX_REQUESTS = 12; // per IP per window

/** Batas total panggilan AI per hari (backstop biaya/kuota). Override via env.
 *  Kosong → default 200. "0" → matikan AI. Nilai tak valid → default 200. */
function dailyAiLimit(): number {
  const raw = process.env.AI_DAILY_LIMIT;
  if (raw == null || raw.trim() === "") return 200;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? n : 200;
}

export interface RateLimitResult {
  ok: boolean;
  remaining: number;
  retryAfterSec: number;
}

// ---- Fallback in-memory (dipakai bila KV tak dikonfigurasi) --------------
type MemBucket = { count: number; resetAt: number };
const mem = new Map<string, MemBucket>();

function memIncr(key: string, ttlSec: number, now: number): number {
  if (mem.size > 5000) {
    for (const [k, b] of mem) if (now >= b.resetAt) mem.delete(k);
  }
  const b = mem.get(key);
  if (!b || now >= b.resetAt) {
    mem.set(key, { count: 1, resetAt: now + ttlSec * 1000 });
    return 1;
  }
  b.count += 1;
  return b.count;
}

/** INCR lewat KV kalau ada; kalau null (tak terkonfigurasi/gagal) → memori. */
async function incr(key: string, ttlSec: number, now: number): Promise<number> {
  const viaKv = await incrWithTtl(key, ttlSec);
  return viaKv ?? memIncr(key, ttlSec, now);
}

/**
 * Rate-limit per key (biasanya IP), fixed window. Kunci menyertakan nomor
 * window agar tiap window jadi key baru (INCR/EXPIRE bersih di Redis).
 */
export async function checkRateLimit(key: string): Promise<RateLimitResult> {
  const now = Date.now();
  const bucket = Math.floor(now / 1000 / WINDOW_SEC);
  const resetAtSec = (bucket + 1) * WINDOW_SEC;
  const count = await incr(`rl:${key}:${bucket}`, WINDOW_SEC * 2, now);

  if (count > MAX_REQUESTS) {
    return {
      ok: false,
      remaining: 0,
      retryAfterSec: Math.max(1, resetAtSec - Math.floor(now / 1000)),
    };
  }
  return { ok: true, remaining: Math.max(0, MAX_REQUESTS - count), retryAfterSec: 0 };
}

/**
 * Backstop GLOBAL: batasi total panggilan AI per hari (UTC) agar lonjakan /
 * abuse tak menguras kuota Gemini. Menghitung tiap PERCOBAAN AI. Bila lewat
 * batas, route memakai rule-based (biaya nol) alih-alih memanggil AI.
 */
export async function checkDailyAiQuota(): Promise<{ ok: boolean; used: number; limit: number }> {
  const limit = dailyAiLimit();
  const now = Date.now();
  const day = new Date(now).toISOString().slice(0, 10); // YYYY-MM-DD (UTC)
  const used = await incr(`ai:day:${day}`, 60 * 60 * 26, now); // TTL ~26 jam
  return { ok: used <= limit, used, limit };
}

/** Ambil IP klien dari header (Vercel mengeset x-forwarded-for). */
export function clientIp(req: Request): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0]!.trim();
  return req.headers.get("x-real-ip")?.trim() || "local";
}
