import { NextResponse } from "next/server";
import {
  MAX_REWRITE_CHARS,
  REWRITE_JSON_SCHEMA,
  REWRITE_SYSTEM_PROMPT,
  RewriteOutputSchema,
  buildRewritePrompt,
  toImprovedCv,
} from "@/lib/rewrite";
import { pickProvider, runGeminiJson, runAnthropicParsed } from "@/lib/llm";
import { isUnlockAllowed } from "@/lib/access";
import { checkRateLimit, checkDailyAiQuota, clientIp } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const maxDuration = 60; // rewrite = panggilan AI penuh, bisa 20-40s

const AI_TIMEOUT_MS = 55_000; // < maxDuration agar timeout kita yang jalan

function fail(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    p,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error("timeout")), ms)),
  ]);
}

/**
 * POST /api/rewrite — BERBAYAR "Perbaiki CV otomatis".
 * Body: { text, code, fileName?, findings? }
 * Return: { cv: ImprovedCV }
 *
 * Gerbang: rate-limit per-IP → KODE AKSES (isUnlockAllowed) → kuota AI harian.
 * Panggilan AI KEDUA (analisis = call pertama). Anti-fabrikasi: angka yang tak
 * ada di CV ditandai [placeholder]. Kunci API hanya di server.
 */
export async function POST(req: Request) {
  const rl = await checkRateLimit(clientIp(req));
  if (!rl.ok) {
    return NextResponse.json(
      { error: `Terlalu banyak permintaan. Coba lagi dalam ${rl.retryAfterSec} detik.` },
      { status: 429, headers: { "retry-after": String(rl.retryAfterSec) } },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail("Permintaan tidak valid.", 400);
  }

  const b = body as { text?: unknown; code?: unknown; fileName?: unknown; findings?: unknown };
  const text = typeof b.text === "string" ? b.text.trim() : "";
  const code = typeof b.code === "string" ? b.code : "";
  const findings = Array.isArray(b.findings)
    ? b.findings.filter((x): x is string => typeof x === "string").slice(0, 10)
    : undefined;
  if (!text) return fail("Teks CV kosong.", 400);
  if (text.length < 40) return fail("Teks CV terlalu pendek untuk ditulis ulang.", 422);

  // Gerbang berbayar: butuh kode akses yang valid.
  if (!isUnlockAllowed(code)) {
    return fail("Kode akses tidak valid. Fitur ini butuh kode berbayar.", 402);
  }

  const provider = pickProvider();
  if (!provider) return fail("Layanan AI belum dikonfigurasi.", 503);

  // Backstop biaya: hormati kuota AI harian global.
  const quota = await checkDailyAiQuota();
  if (!quota.ok) {
    return fail("Kuota AI harian tercapai. Coba lagi besok.", 429);
  }

  try {
    const cvText = text.slice(0, MAX_REWRITE_CHARS);
    const input = buildRewritePrompt(cvText, findings);
    const raw = await withTimeout(
      provider === "gemini"
        ? runGeminiJson(REWRITE_SYSTEM_PROMPT, input, REWRITE_JSON_SCHEMA)
        : runAnthropicParsed(REWRITE_SYSTEM_PROMPT, input, RewriteOutputSchema),
      AI_TIMEOUT_MS,
    );
    const cv = toImprovedCv(raw);
    if (!cv) return fail("AI gagal menulis ulang CV. Coba lagi.", 502);
    return NextResponse.json({ cv });
  } catch (err) {
    console.warn(
      `[rewrite] AI (${provider}) gagal:`,
      err instanceof Error ? err.message : err,
    );
    return fail("Gagal menulis ulang CV (AI lambat/gagal). Coba lagi.", 502);
  }
}
