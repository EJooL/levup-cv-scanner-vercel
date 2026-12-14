// Skema output + prompt untuk analisis CV via LLM (MODE GLOBAL).
//
// Skema ini yang dipaksakan ke model (structured outputs), lalu route
// /api/analyze membungkusnya jadi AnalysisResult (menambah mode + meta + id).

// Pakai subpath zod/v4 — itu yang dipakai zodOutputFormat dari @anthropic-ai/sdk,
// jadi tipe skema cocok dengan helper structured outputs.
import * as z from "zod/v4";
import type {
  AnalysisResult,
  Issue,
  IssueCategory,
  IssueSeverity,
} from "./types";

// Batasi panjang teks CV yang dikirim ke model (kendali biaya). CV normal jauh
// lebih pendek dari ini.
export const MAX_CV_CHARS = 24_000;

/** Output yang diminta dari model — TANPA meta/mode/id (itu ditambah server). */
export const AnalysisOutputSchema = z.object({
  overallScore: z.number(),
  summary: z.string(),
  issues: z.array(
    z.object({
      category: z.enum([
        "personal_info",
        "ats_readability",
        "keyword_match",
        "achievements",
        "language_quality",
      ]),
      severity: z.enum(["critical", "warning", "suggestion"]),
      // GRATIS: menyatakan masalahnya saja, tanpa solusi.
      title: z.string(),
      // BERBAYAR:
      detail: z.string(),
      fix: z.string(),
      rewrite: z.object({ before: z.string(), after: z.string() }).nullable(),
    }),
  ),
  keywordMatch: z
    .object({
      jobTitle: z.string().nullable(),
      matched: z.array(z.string()),
      missing: z.array(z.string()),
    })
    .nullable(),
});

export type AnalysisOutput = z.infer<typeof AnalysisOutputSchema>;

export const SYSTEM_PROMPT = `Kamu reviewer ATS & CV berpengalaman untuk pelamar Indonesia yang melamar ke perusahaan GLOBAL (AS/UK/Kanada atau remote internasional). Nilai CV dengan standar ATS internasional.

Analisis HANYA berdasarkan teks CV yang diberikan. Jangan mengarang masalah yang tidak ada buktinya di teks. Jika sebuah kategori tidak bermasalah, jangan buat issue untuk kategori itu.

Kategori yang diperiksa (MODE GLOBAL):
1. personal_info — data pribadi yang sebaiknya DIHAPUS untuk lamaran global karena ilegal diminta di AS & berisiko bias: tanggal/tempat lahir, umur, status pernikahan, agama, jenis kelamin, kewarganegaraan, nomor identitas, atau penanda foto. Laporkan hanya yang benar-benar ada di teks.
2. ats_readability — tanda struktur sulit dibaca ATS: indikasi tabel/multi-kolom (urutan teks acak/kolom bercampur), header-footer tak lazim, karakter aneh. Hanya jika ada tandanya.
3. keyword_match — jika peran target bisa disimpulkan dari CV, tentukan jobTitle perkiraan lalu daftar skill/kata kunci yang UMUM diharapkan untuk peran itu tapi TIDAK ada di CV (missing) plus beberapa yang sudah ada (matched). Jika tidak bisa disimpulkan, set keywordMatch = null. (Tidak ada deskripsi pekerjaan spesifik.)
4. achievements — poin bergaya "daftar tugas" (mis. "bertanggung jawab atas...", "mengelola...") yang belum jadi pencapaian terukur. Beri rewrite berpola konteks → aksi → hasil. Angka yang tidak tertulis di CV WAJIB jadi placeholder kurung siku, bukan karangan.
5. language_quality — hanya jika CV berbahasa Inggris: frasa kaku/terjemahan harfiah/tidak natural. Beri rewrite versi natural. Lewati jika CV bukan Bahasa Inggris.

Aturan:
- JANGAN PERNAH mengarang fakta. Setiap angka, metrik, nama perusahaan, jumlah orang, persentase, teknologi, dan pencapaian yang kamu tulis HARUS sudah tertulis di CV. Kamu tidak tahu apa pun tentang pelamar selain isi CV.
- Bila sebuah poin memang butuh angka tapi CV tidak menyebutkannya, TULIS PLACEHOLDER dalam kurung siku agar diisi sendiri oleh pelamar — mis. "Menumbuhkan tim dari [jumlah awal] ke [jumlah akhir]", "Memangkas waktu proses [X]%", "Melayani [jumlah] pengguna aktif". DILARANG menebak angka seperti "50.000 pengguna", "tim 5 orang", atau "uptime 99,9%" bila tidak ada di CV. Angka karangan bisa membuat pelamar ketahuan berbohong saat interview — ini kesalahan paling fatal yang bisa kamu buat.
- Aturan yang sama berlaku untuk detail dan fix: jelaskan berdasarkan isi CV, jangan berasumsi.
- overallScore 0-100: kesiapan CV lolos ATS & meyakinkan perekrut global. Makin banyak/berat masalah, makin rendah.
- severity: critical (mis. data pribadi ilegal), warning (menurunkan skor ATS), suggestion (peningkatan).
- title: kalimat SINGKAT yang menyatakan MASALAHNYA saja, TANPA solusi (ditampilkan gratis untuk menunjukkan masalah ada). detail: kenapa itu masalah. fix: cara memperbaiki. rewrite: contoh sebelum/sesudah bila relevan (achievements & language_quality), selain itu null.
- Bahasa untuk summary, title, detail, fix: Bahasa Indonesia. Contoh rewrite "after" pakai bahasa yang sesuai lamaran global (Inggris bila CV berbahasa Inggris).
- Maksimum 8 issue paling berdampak.
- summary: ringkasan umum kondisi CV tanpa membocorkan solusi detail.`;

/**
 * Bentuk JSON Schema dari skema yang sama — dipakai Gemini
 * (`response_format.schema`). Sengaja ditulis manual agar tetap di dalam
 * subset schema yang didukung, dan `rewrite`/`keywordMatch` tidak wajib.
 */
export const ANALYSIS_JSON_SCHEMA: Record<string, unknown> = {
  type: "object",
  properties: {
    overallScore: { type: "number" },
    summary: { type: "string" },
    issues: {
      type: "array",
      items: {
        type: "object",
        properties: {
          category: {
            type: "string",
            enum: [
              "personal_info",
              "ats_readability",
              "keyword_match",
              "achievements",
              "language_quality",
            ],
          },
          severity: { type: "string", enum: ["critical", "warning", "suggestion"] },
          title: { type: "string" },
          detail: { type: "string" },
          fix: { type: "string" },
          rewrite: {
            type: "object",
            properties: { before: { type: "string" }, after: { type: "string" } },
            required: ["before", "after"],
          },
        },
        required: ["category", "severity", "title", "detail", "fix"],
      },
    },
    keywordMatch: {
      type: "object",
      properties: {
        jobTitle: { type: "string" },
        matched: { type: "array", items: { type: "string" } },
        missing: { type: "array", items: { type: "string" } },
      },
      required: ["matched", "missing"],
    },
  },
  required: ["overallScore", "summary", "issues"],
};

const CATEGORIES = new Set<string>([
  "personal_info",
  "ats_readability",
  "keyword_match",
  "achievements",
  "language_quality",
]);
const SEVERITIES = new Set<string>(["critical", "warning", "suggestion"]);

function str(v: unknown): string | undefined {
  return typeof v === "string" && v.trim() ? v.trim() : undefined;
}

/**
 * Ubah JSON mentah dari LLM (provider apa pun) jadi AnalysisResult yang aman
 * dipakai UI. Toleran: field yang hilang/aneh diabaikan, bukan bikin crash.
 * Mengembalikan null bila hasilnya tidak masuk akal sama sekali.
 */
export function toAnalysisResult(
  raw: unknown,
  fileName: string,
  analyzedAtLabel: string,
): AnalysisResult | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;

  const summary = str(o.summary);
  if (!summary || !Array.isArray(o.issues)) return null;

  const issues: Issue[] = [];
  for (const [i, item] of o.issues.slice(0, 12).entries()) {
    if (!item || typeof item !== "object") continue;
    const r = item as Record<string, unknown>;
    const title = str(r.title);
    if (!title) continue;

    const rw =
      r.rewrite && typeof r.rewrite === "object"
        ? (r.rewrite as Record<string, unknown>)
        : null;
    const before = rw ? str(rw.before) : undefined;
    const after = rw ? str(rw.after) : undefined;

    issues.push({
      id: `issue-${i}`,
      category: (CATEGORIES.has(r.category as string)
        ? r.category
        : "ats_readability") as IssueCategory,
      severity: (SEVERITIES.has(r.severity as string)
        ? r.severity
        : "warning") as IssueSeverity,
      title,
      detail: str(r.detail),
      fix: str(r.fix),
      rewrite: before && after ? { before, after } : undefined,
    });
  }

  const rawScore = Number(o.overallScore);
  const overallScore = Number.isFinite(rawScore)
    ? Math.max(0, Math.min(100, Math.round(rawScore)))
    : 60;

  const kmRaw =
    o.keywordMatch && typeof o.keywordMatch === "object"
      ? (o.keywordMatch as Record<string, unknown>)
      : null;
  const keywordMatch =
    kmRaw && Array.isArray(kmRaw.matched) && Array.isArray(kmRaw.missing)
      ? {
          jobTitle: str(kmRaw.jobTitle),
          matched: kmRaw.matched.filter((x): x is string => typeof x === "string"),
          missing: kmRaw.missing.filter((x): x is string => typeof x === "string"),
        }
      : undefined;

  return {
    mode: "global",
    overallScore,
    summary,
    issues,
    keywordMatch,
    meta: { fileName, analyzedAtLabel, engine: "llm" },
  };
}

/**
 * Versi GRATIS dari hasil: buang konten berbayar (detail/fix/rewrite) dari tiap
 * issue. Skor, ringkasan, judul masalah, kategori, dan hitungan kata kunci tetap
 * ada. Dipakai sebagai respons preview /api/analyze; detail lengkap disimpan
 * terpisah dalam token terenkripsi.
 */
export function toFreePreview(full: AnalysisResult): AnalysisResult {
  return {
    ...full,
    issues: full.issues.map((i) => ({
      id: i.id,
      category: i.category,
      severity: i.severity,
      title: i.title,
      // detail/fix/rewrite sengaja DIBUANG dari preview gratis
    })),
  };
}

export function buildUserPrompt(cvText: string): string {
  return `Berikut teks CV yang diekstrak dari PDF. Analisis sesuai instruksi dan kembalikan sesuai skema.

<cv>
${cvText}
</cv>`;
}
