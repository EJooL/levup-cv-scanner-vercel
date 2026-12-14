// Analisis CV berbasis aturan (rule-based) untuk TIER GRATIS — MODE GLOBAL.
//
// Biaya marginal NOL: hanya heuristik teks, jalan di browser tanpa LLM/API.
// Menghasilkan skor + daftar masalah (kategori + severity + judul). TIDAK
// mengisi detail/fix/rewrite — itu konten berbayar (nanti dari LLM).
//
// Keterbatasan jujur: dari teks saja kita tidak bisa "melihat" foto/tabel
// sebagai gambar. Deteksi di sini berbasis kata/pola di teks hasil ekstraksi.

import type { AnalysisResult, Issue, IssueCategory, IssueSeverity } from "./types";

const PENALTY: Record<IssueSeverity, number> = {
  critical: 11,
  warning: 7,
  suggestion: 3,
};

export function analyzeRuleBased(rawText: string, fileName: string): AnalysisResult {
  const text = rawText ?? "";
  const issues: Issue[] = [];
  const push = (
    id: string,
    category: IssueCategory,
    severity: IssueSeverity,
    title: string,
  ) => issues.push({ id, category, severity, title });

  // 1) Data pribadi (personal_info) — ilegal diminta di AS & berisiko bias.
  if (/pas\s*foto|foto\s*(diri|profil)|\bfoto\b|photograph|\bphoto\b/i.test(text))
    push("photo", "personal_info", "critical", "CV menyebut/menyertakan foto");
  if (
    /tanggal lahir|tgl\.?\s*lahir|tempat.{0,20}lahir|\bttl\b|date of birth|\bd\.?o\.?b\.?\b/i.test(
      text,
    )
  )
    push("dob", "personal_info", "critical", "Ada tanggal/tempat lahir");
  if (
    /status\s*(pernikahan|perkawinan|marital)|\bmenikah\b|belum menikah|sudah menikah|\bkawin\b|\blajang\b|marital status/i.test(
      text,
    )
  )
    push("marital", "personal_info", "critical", "Ada status pernikahan");
  if (/\bagama\b|\breligion\b/i.test(text))
    push("religion", "personal_info", "critical", "Ada informasi agama");
  if (/jenis kelamin|\bgender\b|\blaki-?laki\b|\bperempuan\b/i.test(text))
    push("gender", "personal_info", "critical", "Ada jenis kelamin");
  if (/kewarganegaraan|\bnationality\b|\bNIK\b|\bKTP\b|nomor induk kependudukan/i.test(text))
    push("identity", "personal_info", "warning", "Ada data identitas (kewarganegaraan/NIK)");
  // Oversharing khas CV Indonesia — tidak relevan (bahkan mengganggu) untuk lamaran global.
  if (/golongan darah|gol\.?\s*darah|blood type/i.test(text))
    push("bloodtype", "personal_info", "warning", "Ada golongan darah");
  if (/tinggi badan|berat badan|tinggi\s*\/\s*berat|height.{0,12}weight/i.test(text))
    push("bodymetrics", "personal_info", "warning", "Ada tinggi/berat badan");
  if (/\bhobi\b|\bhobbies\b|\bhobby\b/i.test(text))
    push("hobbies", "personal_info", "warning", "Ada bagian hobi/minat pribadi");

  // 2) Pencapaian terukur (achievements) — gaya "daftar tugas" vs hasil berangka.
  //    Ekstraksi PDF sering menghilangkan newline, jadi kita pecah per-klausa
  //    (titik/bullet/titik koma), bukan per-baris.
  const dutyVerb =
    /(bertanggung[\s-]?jawab|mengelola|mengurus|menangani|mengatur|melakukan|membantu|membuat|menggunakan|mengembangkan|membangun|menyelesaikan|memastikan|bekerja|responsible for|in charge of|managing|handling|assisting|worked on|developed|built|created|maintained|tasked with)/i;
  const metricSignal =
    /\d+\s*%|\d[\d.,]*\s*(juta|ribu|orang|user|pengguna|jam|hari|bulan|tahun|x|kali)|\b\d+\s*(?:→|->|ke)\s*\d+\b|→/i;
  const clauses = text
    .split(/[.\n•·;•]+/)
    .map((c) => c.trim())
    .filter((c) => c.length >= 8);
  let taskLines = 0;
  let metricLines = 0;
  for (const c of clauses) {
    if (!dutyVerb.test(c)) continue;
    if (metricSignal.test(c)) metricLines++;
    else taskLines++;
  }
  if (taskLines >= 2 && taskLines > metricLines)
    push(
      "duties",
      "achievements",
      "warning",
      'Sebagian poin masih bergaya "daftar tugas", belum pencapaian terukur',
    );

  // 3) Kualitas bahasa Inggris (language_quality) — hanya jika CV dominan Inggris.
  const enHeaders = (
    text.match(
      /\b(work experience|professional experience|experience|education|skills|summary|objective|projects|certifications|references)\b/gi,
    ) || []
  ).length;
  const idHeaders = (
    text.match(
      /\b(pengalaman kerja|pendidikan|keahlian|ringkasan|riwayat|sertifikat|referensi|data pribadi)\b/gi,
    ) || []
  ).length;
  if (enHeaders >= 3 && enHeaders > idHeaders) {
    const cliches =
      /(responsible for|in charge of|make sure|very good|good in|hard[\s-]?working|team[\s-]?work|self[\s-]?motivated|fast learner|able to work under pressure)/gi;
    if ((text.match(cliches) || []).length >= 2)
      push(
        "english",
        "language_quality",
        "suggestion",
        "Beberapa frasa bahasa Inggris terasa kaku/klise",
      );
  }
  // Kata ganti orang pertama — CV internasional ditulis impersonal (tanpa "saya"/"I am ...").
  const firstPersonId = (text.match(/\b(saya|aku)\b/gi) || []).length;
  const firstPersonEn = /\bI\s+(am|have|was|will|can|really|believe)\b/i.test(text);
  if (firstPersonId >= 2 || firstPersonEn)
    push(
      "firstperson",
      "language_quality",
      "suggestion",
      'CV memakai kata ganti orang pertama ("saya"/"aku"/"I")',
    );

  // Catatan: keterbacaan ATS (tabel/kolom) TIDAK dideteksi di sini — teks yang
  // sudah dibersihkan tidak menyimpan sinyal tata letak. Itu ranah analisis
  // layout/vision (di luar rule-based teks) atau tier berbayar.

  // Skor: 100 dikurangi penalti per masalah, diklamp agar wajar.
  const penalty = issues.reduce((s, i) => s + PENALTY[i.severity], 0);
  const overallScore =
    issues.length === 0 ? 95 : Math.max(38, Math.min(96, 100 - penalty));

  return {
    mode: "global",
    overallScore,
    summary: buildSummary(issues),
    issues,
    meta: {
      fileName,
      analyzedAtLabel: "Analisis cepat (gratis)",
      engine: "rule-based",
    },
  };
}

function buildSummary(issues: Issue[]): string {
  if (issues.length === 0)
    return "CV kamu sudah cukup rapi untuk standar ATS internasional — hanya sedikit ruang untuk dipoles.";

  const hasPersonal = issues.some((i) => i.category === "personal_info");
  const parts = [
    `Kami menemukan ${issues.length} hal yang bisa menurunkan peluang CV-mu lolos sistem ATS perusahaan global.`,
  ];
  if (hasPersonal)
    parts.push(
      "Beberapa di antaranya data pribadi yang sebaiknya dihapus untuk lamaran AS/UK/Kanada.",
    );
  parts.push(
    "Buka rincian tiap masalah, cara memperbaiki, dan contoh rewrite di versi berbayar.",
  );
  return parts.join(" ");
}
