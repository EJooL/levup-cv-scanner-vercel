// Gerbang KODE AKSES (berbayar). Rincian & fitur berbayar hanya terbuka bila
// kode yang dikirim ada di daftar `UNLOCK_CODES` (env, dipisah koma).
//
// TERKUNCI secara default: kalau UNLOCK_CODES kosong, tidak ada kode yang valid.
// Kode dibagikan manual (mis. setelah pembayaran QRIS/transfer).
//
// TODO (pembayaran otomatis): ganti/menambah cek ini dengan verifikasi
// pembayaran (Midtrans/Xendit) + hak akses di Supabase.

function validCodes(): Set<string> {
  return new Set(
    (process.env.UNLOCK_CODES ?? "")
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean),
  );
}

export function isUnlockAllowed(code: string): boolean {
  const codes = validCodes();
  if (codes.size === 0) return false; // belum ada kode → terkunci (aman)
  return codes.has(code.trim());
}
