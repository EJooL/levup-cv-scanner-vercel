import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { GoogleGenAI } from "@google/genai";
import {
  ANALYSIS_JSON_SCHEMA,
  AnalysisOutputSchema,
  MAX_CV_CHARS,
  SYSTEM_PROMPT,
  buildUserPrompt,
  toAnalysisResult,
  toFreePreview,
} from "@/lib/analysis";
import { analyzeRuleBased } from "@/lib/rule-based";
import { checkRateLimit, checkDailyAiQuota, clientIp } from "@/lib/rate-limit";
import { seal } from "@/lib/token";
import { FREE_TIER_USES_AI } from "@/lib/config";

export const runtime = "nodejs";
// 60s = batas fungsi serverless Vercel Hobby. AI_TIMEOUT_MS di bawah harus < ini.
export const maxDuration = 60;

// Model per provider.
const GEMINI_MODEL = "gemini-3.6-flash";
const ANTHROPIC_MODEL = "claude-haiku-4-5";

type Provider = "gemini" | "anthropic";

/** Pilih provider dari kunci yang tersedia (Gemini didahulukan — ada free tier). */
function pickProvider(): Provider | null {
  const explicit = process.env.ANALYSIS_PROVIDER?.trim().toLowerCase();
  if (explicit === "gemini") return process.env.GOOGLE_GENAI_API_KEY ? "gemini" : null;
  if (explicit === "anthropic") return process.env.ANTHROPIC_API_KEY ? "anthropic" : null;
  if (process.env.GOOGLE_GENAI_API_KEY) return "gemini";
  if (process.env.ANTHROPIC_API_KEY) return "anthropic";
  return null;
}

function fail(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

// Batasi lama panggilan AI — kalau provider lambat/menggantung (jaringan),
// jangan biarkan upload ikut menggantung; jatuh ke rule-based saja.
// Gemini + schema JSON bisa makan ~15-40s untuk CV panjang, jadi beri kelonggaran
// (tetap < maxDuration=60 agar timeout kita yang jalan, bukan Vercel yang memutus).
const AI_TIMEOUT_MS = 50_000;

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    p,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error("timeout")), ms)),
  ]);
}

async function runGemini(cvText: string): Promise<unknown> {
  const ai = new GoogleGenAI({ apiKey: process.env.GOOGLE_GENAI_API_KEY });
  const interaction = await ai.interactions.create({
    model: GEMINI_MODEL,
    input: buildUserPrompt(cvText),
    system_instruction: SYSTEM_PROMPT,
    response_format: { type: "text", mime_type: "application/json", schema: ANALYSIS_JSON_SCHEMA },
  });
  const text = interaction.output_text;
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

async function runAnthropic(cvText: string): Promise<unknown> {
  const client = new Anthropic();
  const message = await client.messages.parse({
    model: ANTHROPIC_MODEL,
    max_tokens: 8000,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: buildUserPrompt(cvText) }],
    output_config: { format: zodOutputFormat(AnalysisOutputSchema) },
  });
  if (message.stop_reason === "refusal") throw new Error("refusal");
  return message.parsed_output ?? null;
}

/**
 * POST /api/analyze — PREVIEW (gratis).
 * Body: { text, fileName? } (teks CV dari /api/parse).
 * Return: { result: AnalysisResult (tanpa detail berbayar), token: string|null }
 *
 * AI berjalan SATU kali di sini untuk menghasilkan skor + masalah yang konsisten.
 * Detail/fix/rewrite TIDAK dikirim polos — disegel dalam `token` terenkripsi,
 * dibuka nanti oleh /api/unlock setelah gerbang berbayar lolos. Kalau AI tak
 * tersedia/gagal → fallback rule-based (biaya nol), token null.
 *
 * Kunci API HANYA di server. Rate-limit melindungi kuota/biaya.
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

  const b = body as { text?: unknown; fileName?: unknown };
  const text = typeof b.text === "string" ? b.text.trim() : "";
  const fileName = typeof b.fileName === "string" && b.fileName ? b.fileName : "CV.pdf";
  if (!text) return fail("Teks CV kosong.", 400);
  if (text.length < 40) return fail("Teks CV terlalu pendek untuk dianalisis.", 422);

  // Coba AI untuk preview (skor + masalah yang konsisten dengan versi berbayar).
  const provider = FREE_TIER_USES_AI ? pickProvider() : null;
  if (provider) {
    // Backstop biaya: kalau kuota AI harian global sudah tercapai, jangan panggil
    // AI — pakai rule-based (biaya nol). Melindungi kuota Gemini dari abuse.
    const quota = await checkDailyAiQuota();
    if (!quota.ok) {
      console.warn(
        `[analyze] Kuota AI harian tercapai (${quota.used}/${quota.limit}) → fallback rule-based.`,
      );
    } else {
      try {
        const cvText = text.slice(0, MAX_CV_CHARS);
        const raw = await withTimeout(
          provider === "gemini" ? runGemini(cvText) : runAnthropic(cvText),
          AI_TIMEOUT_MS,
        );
        const label =
          provider === "gemini" ? "Dianalisis AI · Gemini" : "Dianalisis AI · Claude Haiku";
        const full = toAnalysisResult(raw, fileName, label);
        if (full) {
          // Preview gratis + detail lengkap disegel dalam token.
          return NextResponse.json({ result: toFreePreview(full), token: seal(full) });
        }
      } catch (err) {
        // AI gagal (timeout/kuota/kunci/jaringan) → jatuh ke rule-based di bawah.
        // Log ke terminal server agar penyebabnya terlihat saat debugging.
        console.warn(
          `[analyze] AI (${provider}) gagal → fallback rule-based:`,
          err instanceof Error ? err.message : err,
        );
      }
    }
  }

  // Fallback GRATIS: rule-based (biaya nol). Tidak ada konten berbayar → token null.
  return NextResponse.json({ result: analyzeRuleBased(text, fileName), token: null });
}
