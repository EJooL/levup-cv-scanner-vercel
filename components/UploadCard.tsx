"use client";

import { useRef, useState } from "react";
import { useRouter } from "@/i18n/routing";
import { ModeSwitcher } from "./ModeSwitcher";
import {
  saveParsedCV,
  saveAnalysis,
  saveUnlockToken,
  clearAnalysis,
} from "@/lib/cv-store";
import { analyzeRuleBased } from "@/lib/rule-based";
import { ACCEPTED_MIME, MAX_UPLOAD_BYTES, MAX_UPLOAD_MB } from "@/lib/constants";
import type { AnalysisResult } from "@/lib/types";

export function UploadCard() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [busy, setBusy] = useState(false);

  function validateAndSet(f: File | undefined | null) {
    setError(null);
    if (!f) return;
    const isPdf = ACCEPTED_MIME.includes(f.type) || f.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      setError("File harus berformat PDF.");
      return;
    }
    if (f.size > MAX_UPLOAD_BYTES) {
      setError(`Ukuran maksimal ${MAX_UPLOAD_MB} MB.`);
      return;
    }
    setFile(f);
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    validateAndSet(e.dataTransfer.files?.[0]);
  }

  async function analyze() {
    if (!file) {
      setError("Pilih file CV (PDF) dulu.");
      return;
    }
    setError(null);
    clearAnalysis(); // buang hasil analisis lama sebelum mulai
    setBusy(true);

    try {
      // 1. Ekstrak teks dari PDF (server).
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/parse", { method: "POST", body: fd });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data) {
        setError(data?.error ?? "Gagal membaca CV. Coba lagi.");
        setBusy(false);
        return;
      }
      saveParsedCV({
        fileName: data.fileName,
        numPages: data.numPages,
        numChars: data.numChars,
        text: data.text,
      });

      // 2. Analisis PREVIEW (gratis) dari server: skor + masalah (AI bila
      //    tersedia, kalau tidak rule-based). Detail berbayar datang tersegel
      //    dalam `token`, dibuka nanti lewat "Buka rincian".
      try {
        const anRes = await fetch("/api/analyze", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ text: data.text, fileName: data.fileName }),
        });
        const anData = await anRes.json().catch(() => null);
        if (!anRes.ok || !anData?.result) {
          // 429/400/422 dll. — tampilkan pesan server bila ada.
          if (anData?.error) {
            setError(anData.error);
            setBusy(false);
            return;
          }
          throw new Error("bad-response");
        }
        saveAnalysis(anData.result as AnalysisResult);
        saveUnlockToken((anData.token as string | null) ?? null);
      } catch {
        // Server tak terjangkau → analisis rule-based di klien agar app jalan.
        saveAnalysis(analyzeRuleBased(data.text, data.fileName));
        saveUnlockToken(null);
      }

      router.push("/results");
      // spinner tetap jalan sampai navigasi selesai
    } catch {
      setError("Gagal terhubung ke server. Coba lagi.");
      setBusy(false);
    }
  }

  return (
    <div className="w-full rounded-2xl border border-stone-200 bg-white p-5 shadow-lg shadow-stone-200/60 sm:p-6">
      <ModeSwitcher selected="global" />

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
        }}
        className={[
          "mt-4 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-10 text-center transition",
          dragOver
            ? "border-brand bg-brand-soft"
            : "border-stone-300 hover:border-brand-border hover:bg-stone-50",
        ].join(" ")}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-9 w-9 text-brand"
          aria-hidden="true"
        >
          <path
            d="M12 16V4m0 0L8 8m4-4l4 4M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        {file ? (
          <p className="text-sm font-medium text-stone-800">{file.name}</p>
        ) : (
          <>
            <p className="text-sm font-medium text-stone-700">
              Tarik & letakkan CV di sini, atau klik untuk memilih
            </p>
            <p className="text-xs text-stone-500">
              Format PDF · maks {MAX_UPLOAD_MB} MB
            </p>
          </>
        )}
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,application/pdf"
          className="hidden"
          onChange={(e) => validateAndSet(e.target.files?.[0])}
        />
      </div>

      {error && (
        <p className="mt-3 text-sm text-red-600" role="alert">
          {error}
        </p>
      )}

      <button
        type="button"
        onClick={analyze}
        disabled={busy}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-70"
      >
        {busy ? (
          <>
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
            Menganalisis CV…
          </>
        ) : (
          "Analisis CV — Gratis"
        )}
      </button>

      <p className="mt-3 text-center text-xs leading-relaxed text-stone-500">
        CV kamu <span className="font-medium text-stone-600">tidak kami simpan permanen</span> —
        dihapus setelah diproses. Analisis gratis berjalan tanpa AI; isi CV baru dikirim ke
        layanan AI bila kamu memakai fitur berbayar.
      </p>
    </div>
  );
}
