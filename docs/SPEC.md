# LevUp — Spesifikasi Awal

> Salinan bersih dari `levup-spek-claude-code.md`. Sumber kebenaran untuk keputusan produk.

## PENTING — pemisahan dari versi dummy

- Folder ini TERPISAH dari versi dummy. Jangan sentuh/timpa folder dummy.
- Saat deploy: buat proyek Vercel BARU (jangan timpa `cv-scanner-dummy.vercel.app`).
- Analytics: pakai GA property/stream BARU (jangan campur dengan GA dummy `G-PKS42KWDX9`).
- Alasan: versi dummy sedang live mengumpulkan data validasi. Harus tetap utuh.

## Apa yang dibangun

LevUp — scanner CV. Pengguna upload CV (PDF) → dapat skor + masalah (gratis) →
bayar untuk rincian + perbaikan + rewrite → unduh CV. **Scope berhenti di "unduh CV"**
(tidak ada talent pool / berbagi ke recruiter).

**Branding fokus:** pelamar Indonesia → perusahaan global/luar negeri.

## Stack teknologi (final)

- **Next.js (App Router)** — jalan di Vercel gratis, API routes untuk panggilan LLM sisi-server.
- **Tailwind CSS.**
- **LLM: Anthropic API (Claude Haiku).** Panggil HANYA dari API route sisi-server. API key di
  environment variable, JANGAN di frontend.
- **Deploy: Vercel** (proyek baru, gratis).
- **Database (nanti): Supabase free tier** — untuk email & hasil. Belum perlu di langkah awal.

## Keputusan biaya (WAJIB)

- **Pengembangan (sekarang):** boleh pakai LLM untuk semua bagian supaya cepat lihat produk jalan.
- **SEBELUM rilis publik:** bagian GRATIS (skor + deteksi masalah dasar) HARUS dipindah ke
  rule-based (biaya marginal nol). LLM hanya untuk tier BERBAYAR.
- LLM di tier berbayar WAJIB rate-limit.

## Dua mode (global dulu)

- **Mode global (BANGUN DULU):** CV Indonesia → standar ATS internasional.
- **Mode lokal (EKSPANSI, jangan dibangun):** CV → perusahaan Indonesia. Aturannya BERLAWANAN
  (mis. foto: global=buang, lokal=perbaiki). Siapkan struktur toggle, aktifkan hanya global dulu.

## Aturan deteksi MODE GLOBAL

- Foto → "buang untuk lamaran AS/UK/Kanada (parser ATS & risiko bias)".
- Tanggal lahir / status pernikahan / agama / jenis kelamin → "hapus (ilegal diminta di AS)".
- Struktur/tabel kompleks → "tak terbaca ATS".
- Kata kunci JD vs CV → hitung yang hilang.
- Gaya "daftar tugas" → pencapaian terukur ("kelola tim" → "tumbuhkan tim 3→10").
- Kualitas bahasa Inggris (frasa kaku) → CV = sampel kerja pertama untuk remote.

## Garis gratis vs berbayar (di UI)

- **Gratis:** skor keseluruhan + jumlah & kategori masalah. Tunjukkan ADA masalah, sembunyikan
  detail solusi. (Pra-rilis: rule-based.)
- **Berbayar:** rincian tiap masalah + cara perbaiki + rewrite + unduh CV. (LLM, rate-limited.)

## Urutan membangun

1. **Kerangka frontend** — halaman upload + halaman hasil (data dummy dulu). Satu mode (global). ✅
2. **Parsing PDF** — ekstrak teks dari CV.
3. **Integrasi LLM** (API route sisi-server) — kirim teks CV, terima analisis JSON.
4. **Garis gratis/berbayar di UI** — kunci bagian berbayar (fake-door dulu).
5. **Unduh CV.**
6. (Nanti) rate-limit, pindah gratis ke rule-based, pembayaran, mode lokal.

## Privasi (WAJIB akurat)

- Klaim "CV tidak kami simpan permanen" — BUKAN "tidak pernah meninggalkan perangkat"
  (CV dikirim ke LLM API). Jangan over-claim.
- Hapus file CV setelah diproses.

## Non-tujuan (jangan dibangun dulu)

Talent pool · mode lokal · jalur mahasiswa · cover letter · interview prep · PPP pricing ·
akun bisnis.
