import { HeroUpload } from "./HeroUpload";
import { useTranslations } from "next-intl";

export function Hero() {
  const t = useTranslations("Hero");

  const STATS = [
    { value: t("stats.freeValue"), label: t("stats.noAccount") },
    { value: t("stats.catValue"), label: t("stats.category") },
    { value: t("stats.instValue"), label: t("stats.instant") },
  ];

  return (
    <section
      id="top"
      className="relative flex min-h-screen items-center overflow-hidden pt-[68px]"
    >
      {/* Glow latar */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[800px] w-[800px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#b5462f]/20 opacity-50 blur-[120px]" />

      <div className="relative z-10 mx-auto w-full max-w-[1200px] px-6 py-20">
        <div className="grid items-center gap-14 lg:grid-cols-2">
          {/* Kiri — pesan */}
          <div>
            <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-black/10 bg-black/5 dark:border-white/10 dark:bg-white/5 px-3 py-1.5 backdrop-blur-sm">
              <span className="h-2 w-2 rounded-full bg-[#b5462f] shadow-[0_0_8px_#b5462f]" />
              <span className="text-xs font-medium tracking-wide text-black/80 dark:text-white/80">
                {t("badge")}
              </span>
            </div>

            <h1 className="font-display mb-8 bg-gradient-to-br from-black to-black/50 dark:from-white dark:to-white/50 bg-clip-text text-[42px] font-extrabold leading-[1.05] tracking-tight text-transparent sm:text-[64px]">
              {t("title1")} <br />
              <span className="text-[#b5462f] drop-shadow-[0_0_15px_rgba(181,70,47,0.4)]">
                {t("title2")}
              </span>
            </h1>

            <p className="mb-10 max-w-[470px] text-[17px] leading-relaxed text-black/60 dark:text-white/60">
              {t("desc")}
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <a
                href="#upload"
                className="rounded-full bg-[#b5462f] px-8 py-4 text-[16px] font-semibold text-white shadow-[0_0_20px_rgba(181,70,47,0.3)] transition-all duration-300 hover:bg-[#c6553d] hover:shadow-[0_0_30px_rgba(181,70,47,0.5)]"
              >
                {t("btnPrimary")}
              </a>
              <a
                href="#cara-kerja"
                className="text-[15px] font-medium text-black/70 hover:text-black dark:text-white/70 dark:hover:text-white transition-colors"
              >
                {t("btnSecondary")}
              </a>
            </div>

            <div className="mt-16 flex flex-wrap items-center gap-x-10 gap-y-6 border-t border-black/10 dark:border-white/10 pt-10">
              {STATS.map((s) => (
                <div key={s.label}>
                  <div className="font-display mb-2 text-[28px] font-bold leading-none text-black dark:text-white">
                    {s.value}
                  </div>
                  <div className="max-w-[140px] text-[13px] font-medium text-black/50 dark:text-white/50">
                    {s.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Kanan — uploader nyata */}
          <div id="upload" className="scroll-mt-24">
            <HeroUpload />
          </div>
        </div>
      </div>
    </section>
  );
}
