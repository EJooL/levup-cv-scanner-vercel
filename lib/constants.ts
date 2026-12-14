// Batasan unggah, dipakai bersama oleh client (UploadCard) dan server
// (/api/parse) supaya validasi tidak bercabang.

// 4 MB — di bawah limit body serverless Vercel (4.5 MB). CV PDF normal jauh
// lebih kecil dari ini.
export const MAX_UPLOAD_MB = 4;
export const MAX_UPLOAD_BYTES = MAX_UPLOAD_MB * 1024 * 1024;

export const ACCEPTED_MIME: readonly string[] = ["application/pdf"];

// Di bawah ambang ini, teks hasil ekstraksi terlalu sedikit — kemungkinan besar
// CV berbasis gambar / hasil scan (tidak ada teks asli yang bisa dibaca ATS).
export const MIN_TEXT_CHARS = 80;
