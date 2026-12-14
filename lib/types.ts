// Domain types for LevUp CV analysis.
// Shared by the (dummy for now) analysis data, the UI, and later the
// server-side analysis API route.

export type ModeId = "global" | "local";

/**
 * Issue categories for MODE GLOBAL (CV Indonesia -> standar ATS internasional).
 * Local mode will introduce its own (often opposite) categories later.
 */
export type IssueCategory =
  | "personal_info" // foto, tanggal lahir, status nikah, agama, gender
  | "ats_readability" // tabel/struktur kompleks tak terbaca ATS
  | "keyword_match" // kata kunci JD yang hilang di CV
  | "achievements" // gaya "daftar tugas" -> pencapaian terukur
  | "language_quality"; // kualitas bahasa Inggris (frasa kaku)

export type IssueSeverity = "critical" | "warning" | "suggestion";

export interface RewriteExample {
  before: string;
  after: string;
}

export interface Issue {
  id: string;
  category: IssueCategory;
  severity: IssueSeverity;

  // --- GRATIS: cukup untuk menunjukkan bahwa masalah ADA ---
  title: string; // ringkas, aman ditampilkan gratis

  // --- BERBAYAR: rincian + solusi ---
  // Tier gratis (rule-based) TIDAK mengisi ini — hanya deteksi masalahnya.
  // Diisi oleh LLM saat tier berbayar dibuka.
  detail?: string; // penjelasan lengkap kenapa ini masalah
  fix?: string; // cara memperbaikinya
  rewrite?: RewriteExample; // contoh rewrite (jika relevan)
}

export interface KeywordMatch {
  // Jumlah cocok/hilang boleh tampil gratis; daftar kata (missing) = berbayar.
  matched: string[];
  missing: string[];
  jobTitle?: string;
}

export interface AnalysisResult {
  mode: ModeId;

  // --- GRATIS ---
  overallScore: number; // 0-100
  summary: string; // ringkasan umum (tanpa membocorkan solusi)
  issues: Issue[];
  keywordMatch?: KeywordMatch;

  meta: {
    fileName: string;
    analyzedAtLabel: string; // string statis; no Date.now() di sisi ini
    engine: "dummy" | "rule-based" | "llm";
  };
}

/**
 * CV hasil tulis-ulang AI (fitur BERBAYAR "Perbaiki CV otomatis").
 * AI menata ulang & memperkuat CV TANPA mengarang fakta — angka yang tak ada di
 * CV asli ditandai dengan [placeholder] untuk diisi pelamar sendiri.
 */
export interface ImprovedCvSection {
  heading: string; // mis. "Pengalaman", "Pendidikan", "Keahlian"
  bullets: string[]; // poin (bisa berisi [placeholder])
}

export interface ImprovedCV {
  name: string; // nama pelamar (atau "[Nama]" bila tak jelas)
  title: string; // headline/peran, mis. "Backend Engineer"
  contact: string[]; // baris kontak yang sudah dibersihkan (tanpa info bias)
  summary: string; // ringkasan profesional yang diperkuat
  sections: ImprovedCvSection[];
  changes: string[]; // apa yang diubah + bagian yang perlu diisi pelamar
}
