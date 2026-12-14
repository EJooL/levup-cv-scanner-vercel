import { NextResponse } from "next/server";
import { extractText, getDocumentProxy } from "unpdf";
import {
  ACCEPTED_MIME,
  MAX_UPLOAD_BYTES,
  MAX_UPLOAD_MB,
  MIN_TEXT_CHARS,
} from "@/lib/constants";

// unpdf memakai pdf.js -> butuh runtime Node (bukan edge).
export const runtime = "nodejs";

/** Rapikan teks mentah dari pdf.js: normalisasi newline & spasi berlebih. */
function cleanText(raw: string): string {
  return raw
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

function fail(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

/**
 * POST /api/parse
 * Body: multipart/form-data dengan field `file` (PDF).
 * Return: { fileName, numPages, numChars, text }
 *
 * Tidak ada penyimpanan: buffer & teks hanya hidup selama request ini.
 */
export async function POST(req: Request) {
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return fail("Permintaan tidak valid.", 400);
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return fail("File CV tidak ditemukan.", 400);
  }

  const isPdf =
    ACCEPTED_MIME.includes(file.type) || file.name.toLowerCase().endsWith(".pdf");
  if (!isPdf) return fail("File harus berformat PDF.", 415);
  if (file.size === 0) return fail("File kosong.", 400);
  if (file.size > MAX_UPLOAD_BYTES) {
    return fail(`Ukuran maksimal ${MAX_UPLOAD_MB} MB.`, 413);
  }

  let text: string;
  let totalPages: number;
  try {
    const data = new Uint8Array(await file.arrayBuffer());
    const pdf = await getDocumentProxy(data);
    const extracted = await extractText(pdf, { mergePages: true });
    totalPages = extracted.totalPages;
    text = cleanText(extracted.text);
  } catch {
    // PDF terenkripsi / rusak / format tak didukung.
    return fail("CV tidak dapat dibaca. Pastikan PDF tidak terkunci atau rusak.", 422);
  }

  if (text.length < MIN_TEXT_CHARS) {
    return fail(
      "Teks CV hampir tidak terbaca. Kemungkinan CV berbasis gambar/hasil scan — unggah PDF dengan teks asli (bukan foto).",
      422,
    );
  }

  return NextResponse.json({
    fileName: file.name,
    numPages: totalPages,
    numChars: text.length,
    text,
  });
}
