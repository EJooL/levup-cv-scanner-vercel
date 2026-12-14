// Saklar biaya (WAJIB diperhatikan — lihat SPEC).
//
// Menentukan mesin PREVIEW gratis saat upload:
// true  = PREVIEW pakai AI (default): skor + judul masalah dihasilkan AI, jadi
//         KONSISTEN dengan versi berbayar (unlock hanya membuka detail dari token,
//         tanpa panggil AI lagi). Konsekuensi: tiap upload memanggil AI sekali
//         (biaya kecil; Rp 0 di Gemini free tier). Dilindungi rate-limit.
// false = PREVIEW rule-based (biaya nol, di browser). Tidak ada detail berbayar
//         untuk dibuka (tombol jadi fake-door). Skor bisa beda "rasa" dari AI.
//
// Untuk skala publik besar dengan tier berbayar nyata, pertimbangkan false +
// AI hanya setelah pembayaran, atau batasi preview AI (freemium).
export const FREE_TIER_USES_AI = true;
