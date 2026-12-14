"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type {
  AnalysisResult,
  ImprovedCV,
  Issue,
  IssueCategory,
  IssueSeverity,
} from "@/lib/types";
import { CATEGORY_LABELS } from "@/lib/modes";
import { ScoreRing, bandLabel, bandColor } from "@/components/ScoreRing";
import {
  loadParsedCV,
  loadAnalysis,
  saveAnalysis,
  loadUnlockToken,
  saveUnlockCode,
  loadUnlockCode,
  saveImprovedCv,
  loadImprovedCv,
  type ParsedCV,
} from "@/lib/cv-store";
import { downloadReport } from "@/lib/report";
import {
  improvedCvToPlainText,
  downloadImprovedCvMarkdown,
  downloadImprovedCvText,
  downloadImprovedCvHtml,
} from "@/lib/rewrite";
import { useTranslations } from "next-intl";

function getSeverity(t: any) {
  return {
    critical: {
      label: t("severity.critical"),
      dot: "bg-red-500",
      chip: "bg-red-500/10 text-red-300 border-red-500/25",
      accent: "border-l-red-500",
    },
    warning: {
      label: t("severity.warning"),
      dot: "bg-amber-500",
      chip: "bg-amber-500/10 text-amber-300 border-amber-500/25",
      accent: "border-l-amber-500",
    },
    suggestion: {
      label: t("severity.suggestion"),
      dot: "bg-sky-500",
      chip: "bg-sky-500/10 text-sky-300 border-sky-500/25",
      accent: "border-l-sky-500",
    },
  };
}

function getBandLabel(score: number, t: any): string {
  if (score >= 80) return t("scoreBand.excellent");
  if (score >= 60) return t("scoreBand.good");
  if (score >= 40) return t("scoreBand.fair");
  return t("scoreBand.poor");
}



function LockIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} fill="currentColor" aria-hidden="true">
      <path
        fillRule="evenodd"
        d="M10 1a4 4 0 00-4 4v2H5a2 2 0 00-2 2v7a2 2 0 002 2h10a2 2 0 002-2V9a2 2 0 00-2-2h-1V5a4 4 0 00-4-4zm2 6V5a2 2 0 10-4 0v2h4z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function countByCategory(issues: Issue[]): Partial<Record<IssueCategory, number>> {
  return issues.reduce<Partial<Record<IssueCategory, number>>>((acc, i) => {
    acc[i.category] = (acc[i.category] ?? 0) + 1;
    return acc;
  }, {});
}

/** Baris kunci ringkas untuk konten berbayar. */
function LockedRow({ t }: { t: any }) {
  return (
    <div className="mt-3 flex items-center gap-3 rounded-xl border border-dashed border-black/10 bg-black/[0.03] dark:border-white/10 dark:bg-white/[0.03] px-3.5 py-3">
      <span className="grid h-8 w-8 flex-none place-items-center rounded-full bg-black/5 text-black/40 ring-1 ring-black/10 dark:bg-white/5 dark:text-white/40 dark:ring-white/10">
        <LockIcon />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-medium text-black/70 dark:text-white/70">
          {t("lockedRow.title")}
        </p>
        <p className="text-[11px] text-black/40 dark:text-white/40">{t("lockedRow.desc")}</p>
      </div>
      <span className="ml-auto rounded-full bg-black/[0.06] dark:bg-white/[0.06] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-black/50 dark:text-white/50">
        {t("lockedRow.badge")}
      </span>
    </div>
  );
}

/** Detail berbayar terbuka (AI): penjelasan + cara perbaiki + rewrite. */
function IssueDetail({ issue, t }: { issue: Issue; t: any }) {
  return (
    <div className="mt-3 space-y-3 text-sm leading-relaxed text-black/70 dark:text-white/70">
      {issue.detail && <p>{issue.detail}</p>}
      {issue.fix && (
        <div className="rounded-xl bg-black/5 dark:bg-white/5 p-3">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-black/40 dark:text-white/40">
            {t("issueDetail.fix")}
          </p>
          <p className="mt-1 text-black/80 dark:text-white/80">{issue.fix}</p>
        </div>
      )}
      {issue.rewrite && (
        <>
          <div className="grid gap-2 sm:grid-cols-2">
            <div className="rounded-xl border border-red-500/20 bg-red-500/[0.08] p-3">
              <p className="text-[10px] font-bold uppercase tracking-wide text-red-400">
                {t("issueDetail.before")}
              </p>
              <p className="mt-1 text-black/80 line-through decoration-black/20 dark:text-white/80 dark:decoration-white/20">
                {issue.rewrite.before}
              </p>
            </div>
            <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/[0.08] p-3">
              <p className="text-[10px] font-bold uppercase tracking-wide text-emerald-400">
                {t("issueDetail.after")}
              </p>
              <p className="mt-1 text-black/90 dark:text-white/90">{issue.rewrite.after}</p>
            </div>
          </div>
          {/\[[^\]]+\]/.test(issue.rewrite.after) && (
            <p className="text-xs text-black/50 dark:text-white/50">
              {t("issueDetail.bracketNotice").split("[kurung siku]")[0] || t("issueDetail.bracketNotice").split("[square brackets]")[0]}
              <span className="font-medium text-black/70 dark:text-white/70">
                {t("issueDetail.bracketNotice").includes("[kurung siku]") ? "[kurung siku]" : "[square brackets]"}
              </span>
              {t("issueDetail.bracketNotice").split("[kurung siku]")[1] || t("issueDetail.bracketNotice").split("[square brackets]")[1]}
            </p>
          )}
        </>
      )}
    </div>
  );
}

export function ResultsView({ fallback }: { fallback: AnalysisResult }) {
  const t = useTranslations("ResultsView");
  const SEVERITY = getSeverity(t) as Record<IssueSeverity, { label: string; dot: string; chip: string; accent: string }>;

  const [showPaywall, setShowPaywall] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [unlocking, setUnlocking] = useState(false);
  const [unlockError, setUnlockError] = useState<string | null>(null);
  const [hasToken, setHasToken] = useState(false);
  const [codeMode, setCodeMode] = useState(false);
  const [code, setCode] = useState("");
  const [parsed, setParsed] = useState<ParsedCV | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setParsed(loadParsedCV());
    const stored = loadAnalysis();
    setAnalysis(stored);
    if (stored?.issues.some((i) => !!i.detail)) setUnlocked(true);
    setHasToken(!!loadUnlockToken());
    setLoaded(true);
  }, []);

  const result = analysis ?? fallback;
  const counts = countByCategory(result.issues);
  const totalIssues = result.issues.length;
  const km = result.keywordMatch;
  const fileName = parsed?.fileName ?? result.meta.fileName;
  const hasDetail = result.issues.some((i) => !!i.detail);
  const band = bandColor(result.overallScore);

  let summaryText = result.summary;
  if (result.meta.engine === "rule-based") {
    if (result.issues.length === 0) {
      summaryText = t("ruleSummary.perfect");
    } else {
      const hasPersonal = result.issues.some((i) => i.category === "personal_info");
      summaryText = t("ruleSummary.intro", { count: result.issues.length });
      if (hasPersonal) {
        summaryText += t("ruleSummary.hasPersonal");
      }
      summaryText += t("ruleSummary.outro");
    }
  } else if (result.meta.engine === "dummy") {
    summaryText = t("dummy.summary");
  }

  // Klik "Buka rincian": ada detail → tampilkan; ada token → minta kode akses;
  // tak ada token (rule-based) → fake-door.
  function onUnlockClick() {
    if (hasDetail) {
      setUnlocked(true);
      return;
    }
    if (!hasToken) {
      setShowPaywall(true);
      return;
    }
    setUnlockError(null);
    setCodeMode(true);
  }

  // BERBAYAR: buka rincian dari token via /api/unlock dengan KODE AKSES
  // (ter-gate + rate-limit). Tidak memanggil AI lagi → skor tetap sama.
  async function submitCode() {
    const token = loadUnlockToken();
    if (!token) {
      setShowPaywall(true);
      return;
    }
    if (!code.trim()) {
      setUnlockError(t("errors.emptyCode"));
      return;
    }
    setUnlocking(true);
    setUnlockError(null);
    try {
      const res = await fetch("/api/unlock", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ token, code: code.trim() }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data) {
        setUnlockError(data?.error ?? t("errors.failedUnlock"));
        setUnlocking(false);
        return;
      }
      setAnalysis(data as AnalysisResult);
      saveAnalysis(data as AnalysisResult);
      saveUnlockCode(code.trim()); // dipakai ulang oleh fitur "Perbaiki CV otomatis"
      setUnlocked(true);
      setCodeMode(false);
    } catch {
      setUnlockError(t("errors.networkError"));
    }
    setUnlocking(false);
  }

  if (!loaded) {
    return (
      <div className="flex flex-col items-center gap-3 py-24 text-black/40 dark:text-white/40">
        <span className="h-7 w-7 animate-spin rounded-full border-2 border-black/10 dark:border-white/10 border-t-[#b5462f]" />
        <p className="text-sm">{t("loading")}</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {parsed && <ExtractionNotice parsed={parsed} engine={result.meta.engine} t={t} />}

      {/* Ringkasan skor (GRATIS) */}
      <section className="rounded-2xl border border-black/10 bg-black/[0.02] dark:border-white/10 dark:bg-[#18181b]/50 p-6">
        <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:gap-7">
          <div className="flex-none">
            <ScoreRing score={result.overallScore} />
          </div>
          <div className="flex-1 text-center sm:text-left">
            <div className="flex flex-col items-center gap-2 sm:flex-row">
              <h1 className="font-display text-xl font-bold tracking-tight text-black dark:text-white">
                {t("summary.title")}
              </h1>
              <span
                className="inline-flex w-fit items-center rounded-full px-2.5 py-0.5 text-xs font-semibold"
                style={{ backgroundColor: `${band}22`, color: band }}
              >
                {getBandLabel(result.overallScore, t)}
              </span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-black/60 dark:text-white/60">{summaryText}</p>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-black/45 dark:text-white/45 sm:justify-start">
              <span>
                {t("summary.file")} <span className="font-medium text-black/70 dark:text-white/70">{fileName}</span>
              </span>
              <span className="text-black/20 dark:text-white/20">·</span>
              <span>
                {result.meta.engine === "rule-based"
                  ? t("analyzedAtLabel.rule_based")
                  : result.meta.engine === "llm"
                  ? t("analyzedAtLabel.llm")
                  : t("analyzedAtLabel.dummy")}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Ringkasan masalah per kategori (GRATIS: hanya jumlah & kategori) */}
      <section className="rounded-2xl border border-black/10 bg-black/[0.02] dark:border-white/10 dark:bg-[#18181b]/50 p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-black dark:text-white">{totalIssues} {t("categories.issuesFound")}</h2>
          <span className="rounded-full bg-black/5 dark:bg-white/5 px-2 py-0.5 text-[11px] font-medium text-black/50 dark:text-white/50">
            {t("categories.freeBadge")}
          </span>
        </div>
        <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {(Object.keys(counts) as IssueCategory[]).map((cat) => (
            <div
              key={cat}
              className="flex items-center justify-between rounded-xl border border-black/10 bg-black/[0.03] dark:border-white/10 dark:bg-white/[0.03] px-3.5 py-2.5"
            >
              <span className="text-sm text-black/80 dark:text-white/80">{t(`categoryLabels.${cat}`)}</span>
              <span className="grid h-6 min-w-6 place-items-center rounded-full bg-[#b5462f] px-1.5 text-xs font-semibold text-white">
                {counts[cat]}
              </span>
            </div>
          ))}
        </div>

        {km && (
          <div className="mt-4 rounded-xl border border-black/10 bg-black/[0.03] dark:border-white/10 dark:bg-white/[0.03] px-4 py-3">
            <p className="text-sm text-black/80 dark:text-white/80">
              {t("keywords.matchVs")}{" "}
              <span className="font-medium">{km.jobTitle ?? t("keywords.targetJobDesc")}</span>:{" "}
              <span className="font-semibold text-emerald-400">{km.matched.length} {t("keywords.matched")}</span>,{" "}
              <span className="font-semibold text-red-400">{km.missing.length} {t("keywords.missing")}</span>
            </p>
            {unlocked && km.missing.length > 0 ? (
              <p className="mt-2 text-xs text-black/60 dark:text-white/60">
                <span className="font-medium text-black/80 dark:text-white/80">{t("keywords.notInCV")}</span>{" "}
                {km.missing.join(", ")}
              </p>
            ) : (
              <p className="mt-1 text-xs text-black/45 dark:text-white/45">
                {t("keywords.paywallNotice")}
              </p>
            )}
          </div>
        )}
      </section>

      {/* Daftar masalah — judul GRATIS, rincian/solusi BERBAYAR */}
      <section className="space-y-3">
        {(() => {
          const displayIssues = result.meta.engine === "dummy"
            ? result.issues.map(issue => ({
                ...issue,
                title: t(`dummy.issues.${issue.id}.title`),
                detail: t(`dummy.issues.${issue.id}.detail`),
                fix: t(`dummy.issues.${issue.id}.fix`),
                rewrite: issue.rewrite ? {
                  before: issue.id === "duties" ? t(`dummy.issues.duties.rewriteBefore`) : issue.id === "english" ? t(`dummy.issues.english.rewriteBefore`) : issue.rewrite.before,
                  after: issue.id === "duties" ? t(`dummy.issues.duties.rewriteAfter`) : issue.id === "english" ? t(`dummy.issues.english.rewriteAfter`) : issue.rewrite.after
                } : undefined
              }))
            : result.issues;
            
          return displayIssues.map((issue) => {
            const sev = SEVERITY[issue.severity];
            const showReal = unlocked && !!issue.detail;
            return (
              <article
                key={issue.id}
                className={`rounded-2xl border border-l-[3px] border-black/10 bg-black/[0.02] dark:border-white/10 dark:bg-[#18181b]/50 p-5 ${sev.accent}`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium ${sev.chip}`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${sev.dot}`} />
                    {sev.label}
                  </span>
                  <span className="text-[11px] text-black/50 dark:text-white/50">
                    {t(`categoryLabels.${issue.category}`)}
                  </span>
                </div>
                <h3 className="mt-2 text-sm font-semibold text-black dark:text-white">
                  {result.meta.engine === "rule-based" ? t(`ruleIssues.${issue.id}`) : issue.title}
                </h3>

                {showReal ? <IssueDetail issue={issue} t={t} /> : <LockedRow t={t} />}
              </article>
            );
          });
        })()}
      </section>

      {/* Perbaiki CV otomatis (BERBAYAR — hanya setelah unlock) */}
      {unlocked && parsed?.text && <RewriteSection parsed={parsed} result={result} t={t} />}

      {/* CTA berbayar + unduh */}
      <section className="overflow-hidden rounded-2xl bg-gradient-to-br from-[#b5462f] to-[#8f3522] p-6 text-center text-white shadow-[0_0_40px_rgba(181,70,47,0.2)] sm:p-8">
        <h2 className="font-display text-lg font-bold tracking-tight">
          {unlocked
            ? t("cta.unlockedTitle")
            : t("cta.lockedTitle")}
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-white/85">
          {unlocked
            ? t("cta.unlockedDesc")
            : t("cta.lockedDesc")}
        </p>
        {!unlocked && codeMode ? (
          <div className="mt-5">
            <div className="mx-auto flex max-w-md flex-col gap-3 sm:flex-row">
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") submitCode();
                }}
                placeholder={t("cta.placeholder")}
                autoFocus
                className="w-full rounded-xl border border-white/30 bg-white/10 px-4 py-3 text-sm text-white placeholder-white/50 outline-none transition focus:border-white/70"
              />
              <button
                type="button"
                onClick={submitCode}
                disabled={unlocking}
                className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#8f3522] transition hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-80"
              >
                {unlocking ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#8f3522]/30 border-t-[#8f3522]" />
                    {t("cta.unlocking")}
                  </>
                ) : (
                  t("cta.unlockBtn")
                )}
              </button>
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
              <button
                type="button"
                onClick={() => {
                  setCodeMode(false);
                  setUnlockError(null);
                  setCode("");
                }}
                className="text-xs text-white/70 underline underline-offset-2 hover:text-white"
              >
                {t("cta.cancel")}
              </button>
              <span className="text-xs text-white/60">
                {t("cta.noCode")}
              </span>
            </div>
          </div>
        ) : (
          <div className="mt-5 flex flex-col items-center justify-center gap-3 sm:flex-row">
            {!unlocked && (
              <button
                type="button"
                onClick={onUnlockClick}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#8f3522] shadow-sm transition hover:bg-white/90 sm:w-auto"
              >
                {t("cta.unlockFullBtn")}
              </button>
            )}
            <button
              type="button"
              onClick={() => downloadReport(result, unlocked)}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/40 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20 sm:w-auto"
            >
              <svg viewBox="0 0 20 20" className="h-4 w-4" fill="currentColor" aria-hidden="true">
                <path d="M10 2a1 1 0 011 1v7.6l2.3-2.3a1 1 0 011.4 1.4l-4 4a1 1 0 01-1.4 0l-4-4a1 1 0 011.4-1.4L9 10.6V3a1 1 0 011-1z" />
                <path d="M3 15a1 1 0 011 1v1h12v-1a1 1 0 112 0v2a1 1 0 01-1 1H3a1 1 0 01-1-1v-2a1 1 0 011-1z" />
              </svg>
              {t("cta.downloadBtn")}
            </button>
          </div>
        )}
        {unlockError && (
          <p className="mt-4 text-sm text-white" role="alert">
            {unlockError}
          </p>
        )}
      </section>

      <div className="pt-1 text-center">
        <Link
          href="/"
          className="text-sm font-medium text-[#c6553d] transition hover:text-black dark:hover:text-white"
        >
          {t("backLink")}
        </Link>
      </div>

      {showPaywall && <PaywallModal onClose={() => setShowPaywall(false)} t={t} />}
    </div>
  );
}

/** Sorot bagian [kurung siku] agar pelamar tahu apa yang harus diisi sendiri. */
function highlightPlaceholders(text: string) {
  return text.split(/(\[[^\]]+\])/g).map((p, i) =>
    /^\[[^\]]+\]$/.test(p) ? (
      <mark
        key={i}
        className="rounded bg-amber-500/20 px-1 text-amber-700 dark:text-amber-200"
      >
        {p}
      </mark>
    ) : (
      <span key={i}>{p}</span>
    ),
  );
}

/** Pratinjau CV hasil tulis-ulang AI (ala dokumen, tema terang/gelap). */
function ImprovedCvPreview({ cv, t }: { cv: ImprovedCV; t: any }) {
  return (
    <div className="space-y-4 text-black/80 dark:text-white/80">
      <div>
        <h3 className="font-display text-lg font-bold text-black dark:text-white">{cv.name}</h3>
        {cv.title && <p className="text-sm font-medium text-[#c6553d]">{cv.title}</p>}
        {cv.contact.length > 0 && (
          <p className="mt-1 text-xs text-black/50 dark:text-white/50">{cv.contact.join(" · ")}</p>
        )}
      </div>
      {cv.summary && (
        <div>
          <h4 className="text-[11px] font-semibold uppercase tracking-wide text-black/40 dark:text-white/40">
            {t("rewrite.summaryTitle")}
          </h4>
          <p className="mt-1 text-sm leading-relaxed">{highlightPlaceholders(cv.summary)}</p>
        </div>
      )}
      {cv.sections.map((sec, i) => (
        <div key={i}>
          <h4 className="text-[11px] font-semibold uppercase tracking-wide text-black/40 dark:text-white/40">
            {sec.heading}
          </h4>
          <ul className="mt-1 space-y-1.5">
            {sec.bullets.map((b, j) => (
              <li key={j} className="flex gap-2 text-sm leading-relaxed">
                <span className="mt-[7px] h-1 w-1 flex-none rounded-full bg-[#b5462f]" />
                <span>{highlightPlaceholders(b)}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/**
 * BERBAYAR: "Perbaiki CV otomatis". Panggilan AI KEDUA (setelah unlock) yang
 * menulis ulang CV. Memakai ulang kode akses tersimpan; hasil di-cache di
 * sessionStorage agar tak memanggil AI dua kali saat reload.
 */
function RewriteSection({
  parsed,
  result,
  t,
}: {
  parsed: ParsedCV;
  result: AnalysisResult;
  t: any;
}) {
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [cv, setCv] = useState<ImprovedCV | null>(() => loadImprovedCv());
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function startRewrite() {
    const code = (loadUnlockCode() ?? "").trim();
    setStatus("loading");
    setError(null);
    try {
      const findings = result.issues
        .map((i) => (i.fix ? `${i.title} — ${i.fix}` : i.title))
        .slice(0, 10);
      const res = await fetch("/api/rewrite", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          text: parsed.text,
          code,
          fileName: parsed.fileName,
          findings,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.cv) {
        setError(data?.error ?? t("rewrite.genericError"));
        setStatus("error");
        return;
      }
      setCv(data.cv as ImprovedCV);
      saveImprovedCv(data.cv as ImprovedCV);
      setStatus("idle");
    } catch {
      setError(t("rewrite.networkError"));
      setStatus("error");
    }
  }

  async function copyText() {
    if (!cv) return;
    try {
      await navigator.clipboard.writeText(improvedCvToPlainText(cv, t("rewrite.summaryTitle")));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError(t("rewrite.copyError"));
    }
  }

  const actionBtn =
    "inline-flex items-center gap-1.5 rounded-lg border border-black/15 bg-black/[0.04] px-3 py-2 text-xs font-medium text-black/80 transition hover:bg-black/[0.08] dark:border-white/15 dark:bg-white/[0.04] dark:text-white/80 dark:hover:bg-white/[0.09]";

  return (
    <section className="rounded-2xl border border-black/10 bg-black/[0.02] p-6 dark:border-white/10 dark:bg-[#18181b]/50">
      <div className="flex items-center gap-3">
        <span className="grid h-9 w-9 flex-none place-items-center rounded-full bg-[#b5462f]/15 text-[#c6553d]">
          <svg viewBox="0 0 20 20" className="h-5 w-5" fill="currentColor" aria-hidden="true">
            <path d="M11 2l1.6 4L17 7l-3.4 1L12 12l-1-4-4-1 4-1 1-4zM5 11l.9 2.3L8 14l-2.1.8L5 17l-.9-2.2L2 14l2.1-.7L5 11z" />
          </svg>
        </span>
        <div>
          <h2 className="font-display text-base font-bold text-black dark:text-white">
            {t("rewrite.title")}
          </h2>
          <p className="text-xs text-black/50 dark:text-white/50">{t("rewrite.subtitle")}</p>
        </div>
      </div>

      {status === "loading" ? (
        <div className="mt-5 flex flex-col items-center gap-3 py-8 text-black/50 dark:text-white/50">
          <span className="h-7 w-7 animate-spin rounded-full border-2 border-black/10 border-t-[#b5462f] dark:border-white/10" />
          <p className="text-sm">{t("rewrite.loading")}</p>
        </div>
      ) : cv ? (
        <>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={copyText} className={actionBtn}>
              {copied ? t("rewrite.copied") : t("rewrite.copy")}
            </button>
            <button
              type="button"
              onClick={() => downloadImprovedCvMarkdown(cv, parsed.fileName, t("rewrite.summaryTitle"))}
              className={actionBtn}
            >
              {t("rewrite.downloadMd")}
            </button>
            <button
              type="button"
              onClick={() => downloadImprovedCvText(cv, parsed.fileName, t("rewrite.summaryTitle"))}
              className={actionBtn}
            >
              {t("rewrite.downloadTxt")}
            </button>
            <button
              type="button"
              onClick={() => downloadImprovedCvHtml(cv, parsed.fileName, t("rewrite.summaryTitle"), t("rewrite.changesPrintNote"))}
              className={actionBtn}
            >
              {t("rewrite.downloadHtml")}
            </button>
          </div>

          <div className="mt-4 rounded-xl border border-black/10 bg-black/[0.03] p-5 dark:border-white/10 dark:bg-black/20">
            <ImprovedCvPreview cv={cv} t={t} />
          </div>

          {cv.changes.length > 0 && (
            <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/[0.08] p-4">
              <p className="text-xs font-semibold text-amber-700 dark:text-amber-300">
                {t("rewrite.changesTitle")}
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-relaxed text-amber-800/90 dark:text-amber-200/80">
                {cv.changes.map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
              <p className="mt-2 text-[11px] text-amber-700/70 dark:text-amber-200/60">
                {t("rewrite.changesNote")}
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={startRewrite}
            className="mt-4 text-xs text-black/50 underline underline-offset-2 transition hover:text-black/80 dark:text-white/50 dark:hover:text-white/80"
          >
            {t("rewrite.regenerate")}
          </button>
        </>
      ) : (
        <div className="mt-4">
          <p className="text-sm leading-relaxed text-black/60 dark:text-white/60">
            {t.rich("rewrite.intro", {
              mark: (chunks: React.ReactNode) => (
                <span className="rounded bg-amber-500/20 px-1 text-amber-700 dark:text-amber-200">
                  {chunks}
                </span>
              ),
            })}
          </p>
          <button
            type="button"
            onClick={startRewrite}
            className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-[#b5462f] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#8f3522]"
          >
            {t("rewrite.startBtn")}
          </button>
        </div>
      )}

      {error && (
        <p className="mt-3 text-sm text-red-600 dark:text-red-300" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}

/** Bukti CV berhasil diekstrak + label sumber analisis (gratis/AI/contoh). */
function ExtractionNotice({
  parsed,
  engine,
  t,
}: {
  parsed: ParsedCV;
  engine: AnalysisResult["meta"]["engine"];
  t: any;
}) {
  const [open, setOpen] = useState(false);
  return (
    <section className="rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.07] p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 grid h-6 w-6 flex-none place-items-center rounded-full bg-emerald-500 text-white">
          <svg viewBox="0 0 20 20" className="h-4 w-4" fill="currentColor">
            <path
              fillRule="evenodd"
              d="M16.7 5.3a1 1 0 010 1.4l-7.5 7.5a1 1 0 01-1.4 0L3.3 9.7a1 1 0 111.4-1.4l3.3 3.3 6.8-6.8a1 1 0 011.4 0z"
              clipRule="evenodd"
            />
          </svg>
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-emerald-300">{t("extraction.success")}</p>
          <p className="mt-0.5 text-xs text-emerald-400/90">
            {parsed.fileName} · {parsed.numPages} {t("extraction.pages")} ·{" "}
            {parsed.numChars.toLocaleString("id-ID")} {t("extraction.chars")}
          </p>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="mt-2 text-xs font-medium text-emerald-400 underline underline-offset-2 hover:text-emerald-300"
          >
            {open ? t("extraction.hideText") : t("extraction.showText")}
          </button>
          {open && (
            <pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap rounded-lg border border-black/10 bg-black/5 dark:border-white/10 dark:bg-black/30 p-3 text-xs leading-relaxed text-black/70 dark:text-white/70">
              {parsed.text}
            </pre>
          )}
        </div>
      </div>
      <p className="mt-3 border-t border-emerald-500/15 pt-3 text-xs text-emerald-300/80">
        {engine === "dummy" && (
          t.rich("extraction.dummyNote", {
            bold: (chunks: React.ReactNode) => <span className="font-medium">{chunks}</span>
          })
        )}
        {engine === "rule-based" && (
          t.rich("extraction.ruleBasedNote", {
            bold: (chunks: React.ReactNode) => <span className="font-medium">{chunks}</span>
          })
        )}
        {engine === "llm" && (
          t.rich("extraction.llmNote", {
            bold: (chunks: React.ReactNode) => <span className="font-medium">{chunks}</span>
          })
        )}
      </p>
    </section>
  );
}

/**
 * Fake-door: pembayaran belum ada. Modal ini menandai minat dan menjelaskan apa
 * yang akan didapat. Nanti diganti alur pembayaran nyata.
 */
function PaywallModal({ onClose, t }: { onClose: () => void; t: any }) {
  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-2xl border border-black/10 bg-white dark:border-white/10 dark:bg-[#18181b] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[#b5462f]/15 text-[#c6553d]">
          <LockIcon className="h-6 w-6" />
        </div>
        <h3 className="font-display mt-4 text-center text-lg font-bold text-black dark:text-white">
          {t("paywall.title")}
        </h3>
        <p className="mt-2 text-center text-sm leading-relaxed text-black/60 dark:text-white/60">
          {t("paywall.desc")}
        </p>
        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full rounded-xl bg-[#b5462f] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#8f3522]"
        >
          {t("paywall.btn")}
        </button>
      </div>
    </div>
  );
}
