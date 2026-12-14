@AGENTS.md

# LevUp — CV Scanner (produk baru, terpisah dari versi dummy)

Scanner CV untuk pelamar Indonesia yang melamar ke perusahaan global. Baca `docs/SPEC.md`
untuk keputusan produk lengkap.

## Aturan yang tidak boleh dilanggar
- **Terpisah dari dummy:** proyek Vercel BARU, GA property BARU. Jangan sentuh versi dummy.
- **API key LLM hanya di server** (API route + env var). Tidak pernah di frontend.
- **Biaya:** sebelum rilis publik, tier GRATIS harus rule-based (bukan LLM). LLM hanya tier berbayar + rate-limit.
- **Privasi:** klaim "tidak disimpan permanen", BUKAN "tidak pernah meninggalkan perangkat".
- **Mode:** bangun mode global dulu; mode lokal distub (toggle disiapkan, `active:false`).

## Status build (urutan di SPEC)
1. ✅ Kerangka frontend (upload + hasil, data dummy, mode global).
2. ✅ Parsing PDF — `/api/parse` (unpdf) ekstrak teks; client stash di sessionStorage (`lib/cv-store.ts`); halaman hasil tampilkan bukti ekstraksi.
3. ✅ Integrasi LLM — `/api/analyze` mendukung **DUA provider**, dipilih otomatis dari kunci yang terisi (`ANALYSIS_PROVIDER` untuk memaksa):
   - **Gemini** `gemini-3.6-flash` via `@google/genai` (`interactions.create` + `response_format.schema`) — free tier. **✅ TERVERIFIKASI LIVE.**
   - **Claude** `claude-haiku-4-5` via structured outputs zod — berbayar. Belum diuji live.
   - Prompt + skema dipakai bersama (`lib/analysis.ts`); `toAnalysisResult()` menormalkan output kedua provider.
4. ⬜ Garis gratis/berbayar + kunci (fake-door sudah ada di UI).
5. ✅ Unduh **laporan** analisis — `lib/report.ts` (HTML mandiri, client, zero-cost) + tombol "Unduh laporan" di hasil. Detail/fix/rewrite masuk laporan hanya bila `unlocked`. ✅ **Perbaiki CV otomatis** (rewrite LLM penuh) — lihat bagian arsitektur.
6. 🔵 Sebagian jalan lebih awal: **tier GRATIS rule-based** (`lib/rule-based.ts`, client) + **server-gating** (paywall nyata: konten berbayar hanya dari `/api/analyze`) + **rate-limit** per-IP (`lib/rate-limit.ts`). Sisa: pembayaran (Midtrans/Xendit) + hak akses (Supabase) + mode lokal.

## Arsitektur gratis vs berbayar (preview AI + token — konsisten & ter-gate)
- **Saklar:** `lib/config.ts` → `FREE_TIER_USES_AI` (default **true**). true = preview pakai AI (skor konsisten dgn berbayar); false = preview rule-based (nol biaya, tapi tak ada detail utk dibuka).
- **PREVIEW (upload, `/api/analyze`):** AI **satu kali** → `{ result: toFreePreview(full), token: seal(full) }`. `result` = skor + judul masalah + kategori (TANPA detail/fix/rewrite). `token` = versi LENGKAP terenkripsi (`lib/token.ts`, AES-256-GCM, `UNLOCK_SECRET`). AI gagal/timeout(50s, `maxDuration=60`) → fallback `analyzeRuleBased`, token null.
- **UNLOCK (berbayar, `/api/unlock`):** kirim `token` → gerbang → dekripsi → AnalysisResult LENGKAP. **Tidak panggil AI** → skor SAMA dengan preview (objek yang sama). Konten berbayar tak pernah polos di client sebelum ini.
- **Gerbang (kedua route):** `lib/rate-limit.ts` per-IP 12/10mnt (async). Store bersama via `lib/kv.ts` — pakai **Upstash/Vercel KV** (REST, tanpa dep) bila env `UPSTASH_REDIS_REST_URL/_TOKEN` atau `KV_REST_API_URL/_TOKEN` terisi; **fallback in-memory** untuk dev. Lewat batas → 429. Plus **backstop kuota AI harian global** (`checkDailyAiQuota`, `AI_DAILY_LIMIT` default 200, `0`=matikan AI): lewat batas → `/api/analyze` skip AI → rule-based (lindungi kuota Gemini). `/api/unlock`: **gerbang KODE AKSES** — `isUnlockAllowed(code)` cek `code` vs `UNLOCK_CODES` (env, dipisah koma). KOSONG = terkunci total; kode salah/kosong → 402. Kode dibagikan manual (mis. setelah bayar QRIS). UI: input kode muncul di CTA saat "Buka rincian" ditekan (bila ada token). TODO: pembayaran otomatis (Midtrans/Xendit + Supabase) menggantikan kode manual.
- **PERBAIKI CV OTOMATIS (berbayar, `/api/rewrite`):** panggilan AI **KEDUA** (setelah unlock) yang menulis ulang CV penuh → `{ cv: ImprovedCV }`. Gerbang sama: rate-limit → **kode akses** (`lib/access.ts` `isUnlockAllowed`, dipakai bersama `/api/unlock`) → kuota AI harian. Prompt/skema/normalizer + pembuat Markdown/teks/HTML di `lib/rewrite.ts`; runner LLM bersama di `lib/llm.ts` (`pickProvider`, `runGeminiJson`, `runAnthropicParsed`). **Anti-fabrikasi:** angka yang tak ada di CV → `[placeholder]`; data pribadi bias dibuang. UI: `RewriteSection` di `ResultsView` (muncul saat `unlocked`) — tombol → tampil pratinjau + Salin/.md/.txt/HTML. Kode akses dipakai ulang dari `sessionStorage` (`saveUnlockCode`/`loadUnlockCode`); hasil di-cache (`saveImprovedCv`/`loadImprovedCv`). **✅ TERVERIFIKASI LIVE (Gemini).**
- Client (`cv-store.ts`): simpan `result` + `token` di sessionStorage. `ResultsView` unlock → POST token → ganti dgn hasil lengkap. `Issue.detail`/`fix`/`rewrite` opsional; `LockedRow` bila belum ada detail.

## Peta kode
- `app/page.tsx` — **homepage TEMA GELAP** (port desain Figma) → `components/home/*` (HomeNav, Hero+HeroUpload, HowItWorks, Features, SampleReport, BeforeAfter, Pricing, CTASection, HomeFooter). `HeroUpload` = uploader nyata (alur sama, tampilan gelap). Konten: pelamar Indonesia, harga Rupiah, tanpa testimonial/stats palsu.
- **Tema:** homepage gelap (`bg-[#09090b]`, terakota `#b5462f`, font Outfit/Inter/JetBrains). Halaman lain (`/results`) tetap TERANG (Geist, `SiteHeader`/`SiteFooter`/`Brand`). `globals.css` tetap terang; homepage set gelap di wrapper-nya sendiri. `components/UploadCard.tsx` kini tak dipakai (digantikan HeroUpload).
- `app/results/page.tsx` — hasil (data dummy) → `components/results/ResultsView.tsx` (client, paywall + unlock via token).
- `lib/types.ts` — tipe `AnalysisResult` / `Issue` (field gratis vs berbayar dipisah).
- `lib/modes.ts` — konfigurasi mode + label kategori. `lib/dummy-data.ts` — hasil contoh mode global.

## Catatan teknis
- **Next.js 16** (Turbopack default; `params`/`searchParams` async — Promise). Cek `node_modules/next/dist/docs/` bila ragu.
- Tailwind v4 (config via `@theme` di `app/globals.css`).
