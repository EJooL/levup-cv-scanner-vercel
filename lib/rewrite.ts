// Fitur BERBAYAR "Perbaiki CV otomatis": AI menulis ulang CV jadi lebih kuat &
// ATS-friendly TANPA mengarang fakta. Berisi prompt + skema (dipakai server) dan
// pembuat Markdown/teks/HTML + pemicu unduhan (dipakai client). Semua fungsi
// murni; fungsi unduh menyentuh `document` hanya di dalam badannya (aman di SSR).

import * as z from "zod/v4";
import type { ImprovedCV, ImprovedCvSection } from "./types";

/** Batas panjang teks CV yang dikirim ke model (kendali biaya). */
export const MAX_REWRITE_CHARS = 24_000;

// ---- Prompt + skema (server) --------------------------------------------

export const REWRITE_SYSTEM_PROMPT = `Kamu penulis CV profesional untuk pelamar Indonesia yang melamar ke perusahaan GLOBAL (AS/UK/Kanada atau remote internasional). Tugasmu MENULIS ULANG CV yang diberikan menjadi versi yang lebih kuat, rapi, dan ramah ATS internasional.

ATURAN PALING PENTING — JANGAN MENGARANG:
- Kamu tidak tahu apa pun tentang pelamar selain isi CV. Setiap fakta di hasilmu (nama perusahaan, jabatan, tanggal, teknologi, angka, metrik, jumlah orang, persentase, nama sekolah) HARUS sudah ada di CV asli.
- Bila sebuah poin idealnya butuh angka/metrik tapi CV asli tidak menyebutnya, TULIS PLACEHOLDER dalam kurung siku agar diisi pelamar sendiri — mis. "Memangkas waktu proses sebesar [X]%", "Melayani [jumlah] pengguna", "Memimpin tim [jumlah] orang". DILARANG menebak angka. Angka karangan bisa membuat pelamar ketahuan berbohong saat interview.
- JANGAN membuang informasi faktual yang nyata (pengalaman, pendidikan, keahlian, tanggal). Boleh menata ulang & memperbaiki kalimatnya, tapi jangan menghilangkan fakta.

YANG HARUS KAMU LAKUKAN:
- Buang data pribadi yang berisiko bias / ilegal diminta untuk lamaran global: tanggal/tempat lahir, umur, status pernikahan, agama, jenis kelamin, kewarganegaraan, nomor identitas, foto. Jangan sertakan di kontak.
- Ubah poin bergaya "daftar tugas" ("bertanggung jawab atas...", "mengelola...") menjadi pencapaian berpola konteks → aksi → hasil (pakai kata kerja aksi; angka jadi placeholder bila tak ada).
- Perbaiki bahasa yang kaku/klise. Ringkas summary jadi kuat & spesifik.
- Susun struktur ATS: nama, jabatan, kontak bersih, ringkasan, lalu bagian (Pengalaman, Pendidikan, Keahlian, dll.) sesuai isi CV.

BAHASA: tulis hasil dalam BAHASA YANG SAMA dengan CV asli (kalau CV berbahasa Indonesia, hasil Bahasa Indonesia; kalau Inggris, Inggris). Jangan menerjemahkan.

Kembalikan sesuai skema:
- name: nama pelamar (atau "[Nama]" bila tak jelas). title: jabatan/headline.
- contact: array baris kontak yang sudah dibersihkan (email, telepon, kota, LinkedIn — TANPA data bias di atas).
- summary: ringkasan profesional 2-4 kalimat.
- sections: array { heading, bullets[] } — isi CV yang sudah ditata & diperkuat.
- changes: array kalimat singkat (Bahasa Indonesia) berisi APA yang kamu ubah dan bagian [placeholder] mana yang harus diisi pelamar. Ini catatan untuk pelamar, BUKAN bagian dari CV.`;

export const RewriteOutputSchema = z.object({
  name: z.string(),
  title: z.string(),
  contact: z.array(z.string()),
  summary: z.string(),
  sections: z.array(
    z.object({ heading: z.string(), bullets: z.array(z.string()) }),
  ),
  changes: z.array(z.string()),
});

export const REWRITE_JSON_SCHEMA: Record<string, unknown> = {
  type: "object",
  properties: {
    name: { type: "string" },
    title: { type: "string" },
    contact: { type: "array", items: { type: "string" } },
    summary: { type: "string" },
    sections: {
      type: "array",
      items: {
        type: "object",
        properties: {
          heading: { type: "string" },
          bullets: { type: "array", items: { type: "string" } },
        },
        required: ["heading", "bullets"],
      },
    },
    changes: { type: "array", items: { type: "string" } },
  },
  required: ["name", "title", "summary", "sections"],
};

export function buildRewritePrompt(cvText: string, findings?: string[]): string {
  const guide =
    findings && findings.length
      ? `\n\nMasalah yang ditemukan pada analisis (perbaiki ini saat menulis ulang):\n${findings
          .map((f) => `- ${f}`)
          .join("\n")}`
      : "";
  return `Berikut teks CV asli yang diekstrak dari PDF. Tulis ulang sesuai instruksi & skema.${guide}

<cv>
${cvText}
</cv>`;
}

// ---- Normalizer (server) -------------------------------------------------

function s(v: unknown): string | undefined {
  return typeof v === "string" && v.trim() ? v.trim() : undefined;
}
function strArr(v: unknown): string[] {
  return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && !!x.trim()).map((x) => x.trim()) : [];
}

/** Ubah JSON mentah LLM jadi ImprovedCV yang aman. Null bila tak masuk akal. */
export function toImprovedCv(raw: unknown): ImprovedCV | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;

  const sections: ImprovedCvSection[] = [];
  if (Array.isArray(o.sections)) {
    for (const sec of o.sections) {
      if (!sec || typeof sec !== "object") continue;
      const r = sec as Record<string, unknown>;
      const heading = s(r.heading);
      const bullets = strArr(r.bullets);
      if (heading && bullets.length) sections.push({ heading, bullets });
    }
  }

  const summary = s(o.summary);
  if (!summary && sections.length === 0) return null; // tak ada isi berarti

  return {
    name: s(o.name) ?? "[Nama]",
    title: s(o.title) ?? "",
    contact: strArr(o.contact),
    summary: summary ?? "",
    sections,
    changes: strArr(o.changes),
  };
}

// ---- Pembuat dokumen (client + server, murni) ---------------------------

/** CV bersih sebagai Markdown (tanpa catatan perubahan — itu untuk UI saja). */
export function improvedCvToMarkdown(cv: ImprovedCV, summaryTitle: string = "Ringkasan"): string {
  const lines: string[] = [`# ${cv.name}`];
  if (cv.title) lines.push(`**${cv.title}**`);
  if (cv.contact.length) lines.push("", cv.contact.join("  ·  "));
  if (cv.summary) lines.push("", `## ${summaryTitle}`, cv.summary);
  for (const sec of cv.sections) {
    lines.push("", `## ${sec.heading}`);
    for (const b of sec.bullets) lines.push(`- ${b}`);
  }
  return lines.join("\n") + "\n";
}

/** CV bersih sebagai teks polos (untuk .txt & salin ke clipboard). */
export function improvedCvToPlainText(cv: ImprovedCV, summaryTitle: string = "RINGKASAN"): string {
  const lines: string[] = [cv.name];
  if (cv.title) lines.push(cv.title);
  if (cv.contact.length) lines.push(cv.contact.join(" · "));
  if (cv.summary) lines.push("", summaryTitle.toUpperCase(), cv.summary);
  for (const sec of cv.sections) {
    lines.push("", sec.heading.toUpperCase());
    for (const b of sec.bullets) lines.push(`• ${b}`);
  }
  return lines.join("\n") + "\n";
}

function esc(t: string): string {
  return t
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Dokumen HTML mandiri: CV rapi (cetak → PDF). Catatan perubahan hanya tampil
 *  di layar (disembunyikan saat cetak). */
export function improvedCvToHtml(cv: ImprovedCV, summaryTitle: string = "Ringkasan", changesTitle: string = "Catatan perbaikan (tidak dicetak — hapus sebelum kirim):"): string {
  const contact = cv.contact.length
    ? `<p class="contact">${cv.contact.map(esc).join(" &middot; ")}</p>`
    : "";
  const summary = cv.summary
    ? `<h2>${esc(summaryTitle)}</h2><p class="summary">${esc(cv.summary)}</p>`
    : "";
  const sections = cv.sections
    .map(
      (sec) =>
        `<section><h2>${esc(sec.heading)}</h2><ul>${sec.bullets
          .map((b) => `<li>${esc(b)}</li>`)
          .join("")}</ul></section>`,
    )
    .join("");
  const changes = cv.changes.length
    ? `<aside class="changes">
         <strong>${esc(changesTitle)}</strong>
         <ul>${cv.changes.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>
       </aside>`
    : "";

  return `<!doctype html>
<html lang="id"><head><meta charset="utf-8">
<title>${esc(cv.name)} — CV (LevUp)</title>
<style>
  * { box-sizing: border-box; }
  body { font-family: Arial, Helvetica, sans-serif; color: #111; max-width: 720px; margin: 0 auto; padding: 40px 32px; line-height: 1.5; }
  .toolbar { text-align: right; margin-bottom: 12px; }
  .toolbar button { background: #b5462f; color: #fff; border: 0; border-radius: 8px; padding: 8px 14px; font-size: 13px; cursor: pointer; }
  h1 { font-size: 26px; margin: 0; }
  .role { font-size: 15px; color: #333; font-weight: 600; margin: 2px 0 0; }
  .contact { color: #555; font-size: 12.5px; margin: 6px 0 0; }
  h2 { font-size: 13px; text-transform: uppercase; letter-spacing: .06em; color: #b5462f; border-bottom: 1.5px solid #eee; padding-bottom: 4px; margin: 22px 0 8px; }
  .summary { font-size: 13.5px; color: #222; }
  ul { margin: 0; padding-left: 18px; }
  li { font-size: 13.5px; margin: 3px 0; }
  .changes { margin-top: 28px; background: #fff7ed; border: 1px solid #fed7aa; border-radius: 10px; padding: 12px 14px; font-size: 12.5px; color: #7c2d12; }
  .changes ul { margin-top: 6px; }
  @media print { .toolbar, .changes { display: none; } body { padding: 0; } }
</style></head>
<body>
  <div class="toolbar"><button onclick="window.print()">Simpan sebagai PDF</button></div>
  <h1>${esc(cv.name)}</h1>
  ${cv.title ? `<p class="role">${esc(cv.title)}</p>` : ""}
  ${contact}
  ${summary}
  ${sections}
  ${changes}
</body></html>`;
}

// ---- Unduhan (client-only) ----------------------------------------------

function download(filename: string, content: string, mime: string): void {
  if (typeof window === "undefined") return;
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function baseName(fileName: string): string {
  return fileName.replace(/\.pdf$/i, "").replace(/[^a-z0-9\-_]+/gi, "_") || "CV";
}

export function downloadImprovedCvMarkdown(cv: ImprovedCV, fileName: string, summaryTitle: string = "Ringkasan"): void {
  download(`LevUp-CV-${baseName(fileName)}.md`, improvedCvToMarkdown(cv, summaryTitle), "text/markdown;charset=utf-8");
}

export function downloadImprovedCvText(cv: ImprovedCV, fileName: string, summaryTitle: string = "RINGKASAN"): void {
  download(`LevUp-CV-${baseName(fileName)}.txt`, improvedCvToPlainText(cv, summaryTitle), "text/plain;charset=utf-8");
}

export function downloadImprovedCvHtml(cv: ImprovedCV, fileName: string, summaryTitle: string = "Ringkasan", changesTitle: string = "Catatan perbaikan (tidak dicetak — hapus sebelum kirim):"): void {
  download(`LevUp-CV-${baseName(fileName)}.html`, improvedCvToHtml(cv, summaryTitle, changesTitle), "text/html;charset=utf-8");
}
