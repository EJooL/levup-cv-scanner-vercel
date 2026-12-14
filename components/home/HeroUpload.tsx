"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "@/i18n/routing";
import {
  saveParsedCV,
  saveAnalysis,
  saveUnlockToken,
  clearAnalysis,
} from "@/lib/cv-store";
import { analyzeRuleBased } from "@/lib/rule-based";
import { ACCEPTED_MIME, MAX_UPLOAD_BYTES, MAX_UPLOAD_MB } from "@/lib/constants";
import type { AnalysisResult } from "@/lib/types";
import { useTranslations } from "next-intl";

/**
 * Uploader hero — tampilan gelap dari desain, fungsional:
 * pilih file → KONFIRMASI (tombol Analisis) → parse → analyze → /results.
 * Analisis tidak jalan otomatis; menunggu klik tombol.
 */
  export function HeroUpload() {
  const router = useRouter();
  const t = useTranslations("HeroUpload");
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  function pickFile(f: File | undefined | null) {
    setError(null);
    if (!f) return;
    const isPdf = ACCEPTED_MIME.includes(f.type) || f.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      setError(t("errPdf"));
      return;
    }
    if (f.size > MAX_UPLOAD_BYTES) {
      setError(t("errSize", { max: MAX_UPLOAD_MB }));
      return;
    }
    setFile(f); // hanya dipilih — belum dianalisis
  }

  async function startAnalysis() {
    if (!file || busy) return;
    setError(null);
    setBusy(true);
    clearAnalysis();
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/parse", { method: "POST", body: fd });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data) {
        setError(data?.error ?? t("errRead"));
        setBusy(false);
        return;
      }
      saveParsedCV({
        fileName: data.fileName,
        numPages: data.numPages,
        numChars: data.numChars,
        text: data.text,
      });

      try {
        const an = await fetch("/api/analyze", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ text: data.text, fileName: data.fileName }),
        });
        const anData = await an.json().catch(() => null);
        if (!an.ok || !anData?.result) {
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
        saveAnalysis(analyzeRuleBased(data.text, data.fileName));
        saveUnlockToken(null);
      }

      router.push("/results");
    } catch {
      setError(t("errServer"));
      setBusy(false);
    }
  }

  const openPicker = () => {
    if (!busy) inputRef.current?.click();
  };

  return (
    <div className="group relative">
      <div
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          if (!busy) pickFile(e.dataTransfer.files?.[0]);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          if (!busy) setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onClick={() => {
          // Zona hanya jadi tombol pilih saat kosong. Setelah ada file, pakai tombol.
          if (!busy && !file) openPicker();
        }}
        role={!busy && !file ? "button" : undefined}
        tabIndex={!busy && !file ? 0 : undefined}
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === " ") && !busy && !file) openPicker();
        }}
        className={`relative z-10 flex min-h-[380px] flex-col rounded-3xl border p-8 backdrop-blur-xl transition-all duration-500 ${
          busy || dragOver || file
            ? "border-[#b5462f]/40 bg-white/90 dark:bg-[#18181b]/80 shadow-[0_0_40px_rgba(181,70,47,0.12)]"
            : "cursor-pointer border-black/10 bg-white/40 hover:border-black/20 hover:bg-white/60 dark:border-white/10 dark:bg-[#18181b]/40 dark:hover:border-white/20 dark:hover:bg-[#18181b]/60"
        }`}
      >
        {busy ? (
          <ScanningAnimation fileName={file?.name ?? "CV.pdf"} t={t} />
        ) : file ? (
          <Selected
            file={file}
            error={error}
            onAnalyze={startAnalysis}
            onChange={openPicker}
            t={t}
          />
        ) : (
          <Idle error={error} t={t} />
        )}
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,application/pdf"
          className="hidden"
          onChange={(e) => pickFile(e.target.files?.[0])}
        />
      </div>

      <div className="absolute -inset-1 z-0 rounded-3xl bg-gradient-to-tr from-[#b5462f]/20 to-transparent opacity-50 blur-2xl transition-opacity duration-500 group-hover:opacity-100" />
    </div>
  );
}

function Idle({ error, t }: { error: string | null; t: any }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-5 py-10 text-center">
      <div className="grid h-16 w-16 place-items-center rounded-2xl border border-black/10 bg-black/5 text-black/60 dark:border-white/10 dark:bg-white/5 dark:text-white/60 transition-all duration-300 group-hover:scale-110 group-hover:text-black dark:group-hover:text-white">
        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
          />
        </svg>
      </div>
      <div>
        <p className="mb-1 text-[15px] font-medium text-black/80 dark:text-white/80">
          {t("dragDrop")}
        </p>
        <p className="text-[13px] text-black/40 dark:text-white/40">
          {t("orClick", { max: MAX_UPLOAD_MB })}
        </p>
      </div>
      {error && (
        <p className="text-sm text-[#e0745c]" role="alert">
          {error}
        </p>
      )}
      <p className="font-code text-[11px] text-black/30 dark:text-white/25">
        {t("notSaved")}
      </p>
    </div>
  );
}

function Selected({
  file,
  error,
  onAnalyze,
  onChange,
  t,
}: {
  file: File;
  error: string | null;
  onAnalyze: () => void;
  onChange: () => void;
  t: any;
}) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 py-8 text-center">
      <div className="grid h-14 w-14 place-items-center rounded-2xl border border-[#b5462f]/30 bg-[#b5462f]/10 text-[#b5462f]">
        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.8}
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>
      </div>
      <div className="min-w-0 max-w-full">
        <p className="truncate text-[15px] font-medium text-black dark:text-white">{file.name}</p>
        <p className="mt-0.5 text-[12px] text-black/40 dark:text-white/40">
          {file.size < 1024 * 1024
            ? `${Math.max(1, Math.round(file.size / 1024))} KB`
            : `${(file.size / 1024 / 1024).toFixed(2)} MB`}{" "}
          · {t("ready")}
        </p>
      </div>

      {error && (
        <p className="text-sm text-[#e0745c]" role="alert">
          {error}
        </p>
      )}

      <button
        type="button"
        onClick={onAnalyze}
        className="mt-1 w-full max-w-[280px] rounded-full bg-[#b5462f] px-6 py-3.5 text-[15px] font-semibold text-white shadow-[0_0_20px_rgba(181,70,47,0.3)] transition-all duration-300 hover:bg-[#c6553d] hover:shadow-[0_0_30px_rgba(181,70,47,0.5)]"
      >
        {t("btnPrimary")}
      </button>
      <button
        type="button"
        onClick={onChange}
        className="text-[13px] text-black/50 hover:text-black dark:text-white/50 underline underline-offset-2 transition-colors dark:hover:text-white"
      >
        {t("changeFile")}
      </button>
    </div>
  );
}

function ScanningAnimation({ fileName, t }: { fileName: string; t: any }) {
  const [progress, setProgress] = useState(8);

  useEffect(() => {
    const id = setInterval(() => setProgress((p) => Math.min(p + 2, 95)), 60);
    return () => clearInterval(id);
  }, []);

  const steps = [
    { label: t("step1"), done: progress > 20 },
    { label: t("step2"), done: progress > 45 },
    { label: t("step3"), done: progress > 68 },
    { label: t("step4"), done: progress > 85 },
  ];

  return (
    <div className="flex flex-1 flex-col justify-center py-6">
      <div className="mb-8 flex items-center gap-4">
        <div className="grid h-12 w-12 place-items-center rounded-xl border border-[#b5462f]/20 bg-[#b5462f]/10">
          <svg className="h-6 w-6 text-[#b5462f]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
        </div>
        <div className="min-w-0">
          <p className="truncate text-[15px] font-medium text-black dark:text-white">{fileName}</p>
          <p className="font-code text-xs text-[#b5462f]">{t("analyzing")}</p>
        </div>
        <div className="ml-auto">
          <span className="font-display text-2xl font-semibold text-black dark:text-white">{progress}%</span>
        </div>
      </div>

      <div className="mb-8 h-1.5 w-full overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
        <div
          className="h-full rounded-full bg-[#b5462f] shadow-[0_0_10px_#b5462f] transition-all duration-100 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="space-y-4">
        {steps.map((step) => (
          <div key={step.label} className="flex items-center gap-3">
            <div
              className={`grid h-5 w-5 place-items-center rounded-full border transition-all duration-300 ${
                step.done ? "border-[#b5462f] bg-[#b5462f]" : "border-black/20 dark:border-white/20"
              }`}
            >
              {step.done && (
                <svg className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              )}
            </div>
            <span
              className={`text-[14px] transition-colors duration-300 ${
                step.done ? "text-black dark:text-white" : "text-black/40 dark:text-white/40"
              }`}
            >
              {step.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
