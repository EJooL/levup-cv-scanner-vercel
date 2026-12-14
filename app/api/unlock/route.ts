import { NextResponse } from "next/server";
import { open } from "@/lib/token";
import { checkRateLimit, clientIp } from "@/lib/rate-limit";
import { isUnlockAllowed } from "@/lib/access";
import type { AnalysisResult } from "@/lib/types";

export const runtime = "nodejs";

/**
 * Gerbang hak akses (BERBAYAR). Endpoint ini membuka konten berbayar
 * (rincian + cara perbaiki + rewrite) dari token, di balik KODE AKSES
 * (`lib/access.ts` → `isUnlockAllowed`). TERKUNCI secara default.
 */
function fail(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

/**
 * POST /api/unlock — buka rincian berbayar.
 * Body: { token } — token terenkripsi dari /api/analyze.
 * Return: AnalysisResult LENGKAP (dengan detail/fix/rewrite).
 *
 * Tidak memanggil AI (cuma dekripsi) → cepat, hemat, dan skor tetap SAMA
 * dengan preview (objek analisis yang sama).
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

  const b = body as { token?: unknown; code?: unknown };
  const token = typeof b.token === "string" ? b.token : "";
  const code = typeof b.code === "string" ? b.code.trim() : "";
  if (!token) return fail("Tidak ada rincian untuk dibuka.", 400);

  // Gerbang berbayar: butuh kode akses yang valid.
  if (!isUnlockAllowed(code)) {
    return fail("Kode akses tidak valid. Rincian lengkap butuh kode berbayar.", 402);
  }

  const full = open<AnalysisResult>(token);
  if (!full) return fail("Token tidak valid atau kedaluwarsa.", 400);

  return NextResponse.json(full);
}
