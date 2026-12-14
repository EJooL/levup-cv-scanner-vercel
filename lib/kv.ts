// Penyimpanan bersama (persisten) untuk rate-limit & kuota harian.
//
// Di serverless (Vercel) tiap request bisa jatuh ke instance berbeda, jadi
// penghitung di memori TIDAK bisa dipercaya. Modul ini memakai Upstash Redis /
// Vercel KV lewat REST API BILA env-nya terisi; kalau tidak, mengembalikan null
// sehingga pemanggil bisa fallback ke penghitung in-memory (cukup untuk dev).
//
// Tanpa dependensi tambahan — cukup `fetch`. Kompatibel dengan:
//   - Upstash:  UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN
//   - Vercel KV: KV_REST_API_URL      + KV_REST_API_TOKEN

function creds(): { url: string; token: string } | null {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  return url && token ? { url: url.replace(/\/+$/, ""), token } : null;
}

/** true bila store bersama (Upstash/Vercel KV) terkonfigurasi. */
export function kvConfigured(): boolean {
  return creds() !== null;
}

/**
 * INCR `key` lalu set TTL (detik) dalam satu pipeline atomik.
 * Return nilai count yang baru, atau `null` bila KV tak dikonfigurasi / gagal
 * (pemanggil harus fallback ke memori).
 */
export async function incrWithTtl(key: string, ttlSec: number): Promise<number | null> {
  const c = creds();
  if (!c) return null;
  try {
    const res = await fetch(`${c.url}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${c.token}`,
        "content-type": "application/json",
      },
      body: JSON.stringify([
        ["INCR", key],
        ["EXPIRE", key, String(ttlSec)],
      ]),
      cache: "no-store",
    });
    if (!res.ok) return null;
    // Upstash/Vercel KV mengembalikan array hasil: [{result:n}, {result:1}]
    const data = (await res.json()) as Array<{ result?: unknown }>;
    const n = Array.isArray(data) ? data[0]?.result : undefined;
    return typeof n === "number" ? n : null;
  } catch {
    return null; // jaringan/parse gagal → biar pemanggil fallback ke memori
  }
}
