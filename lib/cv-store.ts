// Penyimpanan sementara hasil parsing CV, di sisi client saja.
//
// Dipakai untuk membawa teks CV dari halaman upload ke halaman hasil tanpa
// menaruhnya di URL. sessionStorage = ephemeral: terhapus saat tab ditutup,
// tidak pernah menyentuh server kita untuk disimpan. Sesuai klaim privasi
// "tidak disimpan permanen".
//
// Nanti (Langkah 3) `text` inilah yang dikirim ke /api/analyze (LLM).

import type { AnalysisResult, ImprovedCV } from "./types";

export interface ParsedCV {
  fileName: string;
  numPages: number;
  numChars: number;
  text: string;
}

const KEY = "levup:parsed-cv";
const ANALYSIS_KEY = "levup:analysis";
const TOKEN_KEY = "levup:unlock-token";
const CODE_KEY = "levup:unlock-code";
const IMPROVED_KEY = "levup:improved-cv";

export function saveParsedCV(cv: ParsedCV): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(KEY, JSON.stringify(cv));
  } catch {
    // storage penuh / diblokir — abaikan, halaman hasil akan fallback ke dummy.
  }
}

export function loadParsedCV(): ParsedCV | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as ParsedCV) : null;
  } catch {
    return null;
  }
}

export function clearParsedCV(): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // abaikan
  }
}

// --- Hasil analisis (Langkah 3): AnalysisResult dari /api/analyze ---

export function saveAnalysis(result: AnalysisResult): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(ANALYSIS_KEY, JSON.stringify(result));
  } catch {
    // abaikan
  }
}

export function loadAnalysis(): AnalysisResult | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(ANALYSIS_KEY);
    return raw ? (JSON.parse(raw) as AnalysisResult) : null;
  } catch {
    return null;
  }
}

export function clearAnalysis(): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.removeItem(ANALYSIS_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(CODE_KEY);
    sessionStorage.removeItem(IMPROVED_KEY);
  } catch {
    // abaikan
  }
}

// --- Token unlock (terenkripsi, berisi detail berbayar) ---

export function saveUnlockToken(token: string | null): void {
  if (typeof window === "undefined") return;
  try {
    if (token) sessionStorage.setItem(TOKEN_KEY, token);
    else sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    // abaikan
  }
}

export function loadUnlockToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return sessionStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

// --- Kode akses yang dipakai untuk unlock (dipakai ulang oleh fitur rewrite) ---

export function saveUnlockCode(code: string): void {
  if (typeof window === "undefined") return;
  try {
    if (code) sessionStorage.setItem(CODE_KEY, code);
  } catch {
    // abaikan
  }
}

export function loadUnlockCode(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return sessionStorage.getItem(CODE_KEY);
  } catch {
    return null;
  }
}

// --- CV hasil perbaikan AI (fitur berbayar "Perbaiki CV otomatis") ---

export function saveImprovedCv(cv: ImprovedCV): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(IMPROVED_KEY, JSON.stringify(cv));
  } catch {
    // abaikan
  }
}

export function loadImprovedCv(): ImprovedCV | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(IMPROVED_KEY);
    return raw ? (JSON.parse(raw) as ImprovedCV) : null;
  } catch {
    return null;
  }
}
