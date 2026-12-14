import { useTranslations } from "next-intl";

export function SampleReport() {
  const t = useTranslations("SampleReport");

  const SCORES = [
    { label: t("scores.0"), val: 62 },
    { label: t("scores.1"), val: 55 },
    { label: t("scores.2"), val: 71 },
    { label: t("scores.3"), val: 60 },
  ];

  const PRESENT = ["REST API", "PostgreSQL", "Docker", "CI/CD", "Agile"];
  const MISSING = ["Kubernetes", "gRPC", "observability", "unit testing", "AWS"];

  const HIGHLIGHTS = [
    t("highlights.0"),
    t("highlights.1"),
    t("highlights.2"),
    t("highlights.3"),
  ];

  return (
    <section id="contoh" className="relative scroll-mt-16 py-28">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="grid grid-cols-1 items-center gap-16 lg:grid-cols-2">
          {/* Kiri — teks */}
          <div>
            <div className="mb-6 inline-flex items-center rounded-full border border-black/10 bg-black/5 dark:border-white/10 dark:bg-white/5 px-3 py-1">
              <span className="text-[12px] font-medium uppercase tracking-wide text-[#b5462f]">
                {t("badge")}
              </span>
            </div>
            <h2 className="font-display mb-6 text-[36px] font-extrabold leading-tight text-black dark:text-white sm:text-[48px]">
              {t("title1")}
              <br />
              {t("title2")}
            </h2>
            <p className="mb-10 max-w-[480px] text-[17px] leading-relaxed text-black/60 dark:text-white/60">
              {t("desc")}
            </p>
            <ul className="space-y-4">
              {HIGHLIGHTS.map((item) => (
                <li key={item} className="flex items-center gap-4">
                  <span className="grid h-6 w-6 flex-none place-items-center rounded-full bg-[#b5462f]/20 text-[#b5462f]">
                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </span>
                  <span className="text-[15px] font-medium text-black/80 dark:text-white/80">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Kanan — kartu laporan contoh */}
          <div className="overflow-hidden rounded-[32px] border border-black/10 bg-white shadow-2xl shadow-black/5 dark:border-white/10 dark:bg-[#18181b] dark:shadow-black/50">
            <div className="flex flex-col justify-between gap-4 border-b border-black/5 bg-black/5 dark:border-white/5 dark:bg-white/5 px-8 py-6 sm:flex-row sm:items-center">
              <div>
                <div className="font-code mb-2 text-[10px] uppercase tracking-widest text-black/40 dark:text-white/40">
                  {t("reportHeader")}
                </div>
                <div className="font-display text-[20px] font-semibold text-black dark:text-white">
                  {t("reportName")}
                </div>
              </div>
              <div className="flex items-baseline gap-2 sm:block sm:text-right">
                <div className="font-display text-[42px] font-extrabold leading-none text-[#b5462f] drop-shadow-[0_0_10px_rgba(181,70,47,0.4)]">
                  58
                </div>
                <div className="text-[12px] font-medium uppercase tracking-wider text-black/40 dark:text-white/40">
                  / 100
                </div>
              </div>
            </div>

            <div className="border-b border-black/5 dark:border-white/5 px-8 pb-6 pt-8">
              <div className="grid grid-cols-1 gap-x-10 gap-y-6 sm:grid-cols-2">
                {SCORES.map((item) => (
                  <div key={item.label}>
                    <div className="mb-2 flex justify-between">
                      <span className="text-[13px] text-black/70 dark:text-white/70">{item.label}</span>
                      <span className="font-code text-[13px] text-black dark:text-white">{item.val}%</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-black/5 dark:bg-white/5">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#8f3522] to-[#b5462f]"
                        style={{ width: `${item.val}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-b border-black/5 dark:border-white/5 px-8 py-6">
              <div className="mb-4 text-[11px] font-semibold uppercase tracking-wider text-black/40 dark:text-white/40">
                {t("presentKeywords")}
              </div>
              <div className="mb-6 flex flex-wrap gap-2">
                {PRESENT.map((k) => (
                  <span
                    key={k}
                    className="rounded-full border border-black/10 bg-black/5 dark:border-white/10 dark:bg-white/5 px-3 py-1 text-[12px] text-black/70 dark:text-white/70"
                  >
                    {k}
                  </span>
                ))}
              </div>
              <div className="mb-4 text-[11px] font-semibold uppercase tracking-wider text-black/40 dark:text-white/40">
                {t("missingKeywords")}
              </div>
              <div className="flex flex-wrap gap-2">
                {MISSING.map((k) => (
                  <span
                    key={k}
                    className="rounded-full border border-[#b5462f]/20 bg-[#b5462f]/10 px-3 py-1 text-[12px] text-[#b5462f]"
                  >
                    + {k}
                  </span>
                ))}
              </div>
            </div>

            <div className="bg-black/[0.02] dark:bg-white/[0.02] px-8 py-6">
              <div className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-black/40 dark:text-white/40">
                {t("summaryTitle")}
              </div>
              <p className="text-[14px] leading-relaxed text-black/60 dark:text-white/60">
                {t("summaryText")}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
