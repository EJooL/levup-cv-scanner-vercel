// Pembuat laporan analisis CV yang bisa diunduh (Langkah 5).
//
// Client-side, biaya nol: merangkai HTML mandiri (gaya inline) yang bisa dibuka
// di browser lalu disimpan sebagai PDF (Ctrl/Cmd+P). Detail/fix/rewrite hanya
// dimasukkan bila `includeDetails` (mis. tier berbayar/AI terbuka).

import type { AnalysisResult, IssueSeverity } from "./types";
import { CATEGORY_LABELS } from "./modes";

const SEVERITY_LABEL: Record<IssueSeverity, string> = {
  critical: "Kritis",
  warning: "Perlu perhatian",
  suggestion: "Saran",
};

const SEVERITY_COLOR: Record<IssueSeverity, string> = {
  critical: "#dc2626",
  warning: "#d97706",
  suggestion: "#0284c7",
};

function bandLabel(score: number): string {
  if (score >= 80) return "Siap kirim";
  if (score >= 60) return "Perlu polesan";
  if (score >= 40) return "Perlu perbaikan";
  return "Berisiko tersaring";
}

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function buildReportHtml(
  result: AnalysisResult,
  includeDetails: boolean,
): string {
  const { overallScore, summary, issues, keywordMatch, meta } = result;
  const dateLabel = new Date().toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const issuesHtml = issues
    .map((it) => {
      const color = SEVERITY_COLOR[it.severity];
      const detail =
        includeDetails && it.detail
          ? `
        <p class="detail">${esc(it.detail)}</p>
        ${it.fix ? `<div class="fix"><strong>Cara perbaiki:</strong> ${esc(it.fix)}</div>` : ""}
        ${
          it.rewrite
            ? `<div class="rw">
                 <div class="before"><span>Sebelum</span>${esc(it.rewrite.before)}</div>
                 <div class="after"><span>Sesudah</span>${esc(it.rewrite.after)}</div>
               </div>
               ${
                 /\[[^\]]+\]/.test(it.rewrite.after)
                   ? `<p class="ph">Ganti bagian dalam [kurung siku] dengan angka aslimu — jangan pakai angka karangan.</p>`
                   : ""
               }`
            : ""
        }`
          : `<p class="locked">Rincian, cara perbaiki, dan contoh rewrite tersedia di versi berbayar.</p>`;
      return `
      <div class="issue">
        <div class="ihead">
          <span class="sev" style="background:${color}1a;color:${color};border-color:${color}55">${SEVERITY_LABEL[it.severity]}</span>
          <span class="cat">${esc(CATEGORY_LABELS[it.category])}</span>
        </div>
        <h3>${esc(it.title)}</h3>
        ${detail}
      </div>`;
    })
    .join("");

  const kmHtml = keywordMatch
    ? `<div class="km">
         <strong>Kecocokan kata kunci</strong> vs ${esc(keywordMatch.jobTitle ?? "peran target")}:
         ${keywordMatch.matched.length} cocok, ${keywordMatch.missing.length} hilang.
         ${
           includeDetails && keywordMatch.missing.length
             ? `<div class="miss"><strong>Belum ada di CV:</strong> ${esc(keywordMatch.missing.join(", "))}</div>`
             : ""
         }
       </div>`
    : "";

  return `<!doctype html>
<html lang="id"><head><meta charset="utf-8">
<title>LevUp — Laporan Analisis CV</title>
<style>
  * { box-sizing: border-box; }
  body { font-family: Arial, Helvetica, sans-serif; color: #0f172a; max-width: 720px; margin: 0 auto; padding: 32px 24px; line-height: 1.55; }
  .toolbar { text-align: right; margin-bottom: 16px; }
  .toolbar button { background: #4f46e5; color: #fff; border: 0; border-radius: 8px; padding: 8px 14px; font-size: 13px; cursor: pointer; }
  h1 { font-size: 22px; margin: 0; }
  .meta { color: #64748b; font-size: 12px; margin-top: 4px; }
  .scorebox { display: flex; align-items: center; gap: 16px; border: 1px solid #e2e8f0; border-radius: 14px; padding: 16px; margin: 20px 0; }
  .score { font-size: 40px; font-weight: 800; line-height: 1; }
  .band { font-size: 12px; color: #475569; border: 1px solid #e2e8f0; border-radius: 999px; padding: 2px 8px; display: inline-block; margin-bottom: 6px; }
  .summary { color: #334155; font-size: 14px; }
  h2 { font-size: 15px; border-bottom: 1px solid #e2e8f0; padding-bottom: 6px; margin: 24px 0 12px; }
  .issue { border: 1px solid #e2e8f0; border-radius: 12px; padding: 14px; margin-bottom: 12px; page-break-inside: avoid; }
  .ihead { display: flex; gap: 8px; align-items: center; font-size: 11px; }
  .sev { border: 1px solid; border-radius: 999px; padding: 1px 8px; font-weight: 600; }
  .cat { color: #64748b; }
  .issue h3 { font-size: 14px; margin: 8px 0 6px; }
  .detail { font-size: 13px; color: #475569; margin: 6px 0; }
  .fix { font-size: 13px; background: #f8fafc; border-radius: 8px; padding: 8px 10px; margin: 6px 0; }
  .rw { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 6px; }
  .rw > div { font-size: 12px; border-radius: 8px; padding: 8px; }
  .rw span { display: block; font-weight: 700; font-size: 10px; text-transform: uppercase; margin-bottom: 3px; }
  .before { background: #fef2f2; } .before span { color: #dc2626; }
  .after { background: #ecfdf5; } .after span { color: #059669; }
  .locked { font-size: 12px; color: #94a3b8; font-style: italic; }
  .ph { font-size: 11px; color: #78716c; margin: 6px 0 0; }
  .km { border: 1px solid #e2e8f0; border-radius: 12px; padding: 12px 14px; font-size: 13px; }
  .miss { margin-top: 6px; font-size: 12px; color: #475569; }
  footer { margin-top: 28px; border-top: 1px solid #e2e8f0; padding-top: 12px; color: #94a3b8; font-size: 11px; }
  @media print { .toolbar { display: none; } body { padding: 0; } }
</style></head>
<body>
  <div class="toolbar"><button onclick="window.print()">Simpan sebagai PDF</button></div>
  <h1>LevUp — Laporan Analisis CV</h1>
  <div class="meta">File: ${esc(meta.fileName)} · Mode global (ATS internasional) · ${dateLabel}</div>

  <div class="scorebox">
    <div class="score">${overallScore}<span style="font-size:14px;color:#94a3b8">/100</span></div>
    <div>
      <span class="band">${bandLabel(overallScore)}</span>
      <p class="summary">${esc(summary)}</p>
    </div>
  </div>

  ${kmHtml}

  <h2>${issues.length} masalah ditemukan</h2>
  ${issuesHtml}

  <footer>
    Dibuat oleh LevUp — scanner CV untuk lamaran global. CV tidak disimpan permanen.
    ${includeDetails ? "" : "Rincian & perbaikan tersedia di versi berbayar."}
  </footer>
</body></html>`;
}

/** Client-only: unduh laporan sebagai file .html (bisa dibuka lalu simpan PDF). */
export function downloadReport(result: AnalysisResult, includeDetails: boolean): void {
  if (typeof window === "undefined") return;
  const html = buildReportHtml(result, includeDetails);
  const safeName =
    result.meta.fileName.replace(/\.pdf$/i, "").replace(/[^a-z0-9\-_]+/gi, "_") || "CV";
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `LevUp-Laporan-${safeName}.html`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
