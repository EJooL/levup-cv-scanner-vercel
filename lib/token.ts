// Token terenkripsi untuk menyimpan konten BERBAYAR (detail/fix/rewrite) di sisi
// client tanpa bisa dibaca. Preview gratis dikirim apa adanya; detail lengkap
// dibungkus token ini, dan hanya server (punya kunci) yang bisa membukanya —
// setelah gerbang berbayar lolos. Jadi konten berbayar tak bisa diintip via
// DevTools/sessionStorage.
//
// AES-256-GCM (node:crypto). Server-only (route runtime = nodejs).

import crypto from "node:crypto";

const SECRET = process.env.UNLOCK_SECRET || "levup-dev-secret-ganti-di-produksi";
const KEY = crypto.createHash("sha256").update(SECRET).digest(); // 32 byte

export function seal(payload: unknown): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", KEY, iv);
  const data = Buffer.concat([
    cipher.update(JSON.stringify(payload), "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, data]).toString("base64url");
}

export function open<T = unknown>(token: string): T | null {
  try {
    const buf = Buffer.from(token, "base64url");
    const iv = buf.subarray(0, 12);
    const tag = buf.subarray(12, 28);
    const data = buf.subarray(28);
    const decipher = crypto.createDecipheriv("aes-256-gcm", KEY, iv);
    decipher.setAuthTag(tag);
    const out = Buffer.concat([decipher.update(data), decipher.final()]);
    return JSON.parse(out.toString("utf8")) as T;
  } catch {
    return null; // token rusak / kunci berubah
  }
}
