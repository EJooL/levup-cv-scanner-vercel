// Menggantikan section "testimonial palsu". Ini contoh perbaikan NYATA (rewrite),
// bukan testimoni mengarang. Angka ditulis sebagai [placeholder] — jujur, diisi
// pemakai dengan data aslinya.
import { useTranslations } from "next-intl";

export function BeforeAfter() {
  const t = useTranslations("BeforeAfter");

  const EXAMPLES = [
    {
      tag: t("examples.0.tag"),
      before: t("examples.0.before"),
      after: t("examples.0.after"),
    },
    {
      tag: t("examples.1.tag"),
      before: t("examples.1.before"),
      after: t("examples.1.after"),
    },
    {
      tag: t("examples.2.tag"),
      before: t("examples.2.before"),
      after: t("examples.2.after"),
    },
  ];

  return (
    <section className="border-y border-black/5 bg-black/5 dark:border-white/5 dark:bg-[#18181b]/30 py-28 transition-colors duration-300">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="mb-16 text-center">
            <div className="mb-6 inline-flex items-center rounded-full border border-black/10 bg-black/5 dark:border-white/10 dark:bg-white/5 px-3 py-1">
              <span className="text-[12px] font-medium uppercase tracking-wide text-[#b5462f]">
                {t("badge")}
              </span>
            </div>
            <h2 className="font-display text-[36px] font-extrabold text-black dark:text-white sm:text-[48px]">
              {t("title")}
            </h2>
            <p className="mx-auto mt-6 max-w-[560px] text-[16px] text-black/50 dark:text-white/50">
              {t("desc1")}{" "}
              <span className="font-code text-black/70 dark:text-white/70">{t("descBracket")}</span>{" "}
              {t("desc2")}
            </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {EXAMPLES.map((ex, i) => (
            <div
              key={i}
              className="flex flex-col rounded-[28px] border border-black/10 bg-black/[0.02] dark:border-white/10 dark:bg-white/[0.02] p-7"
            >
              <span className="font-code mb-6 w-fit rounded-full border border-black/10 bg-black/5 px-2.5 py-0.5 text-[10px] uppercase tracking-wider text-black/50 dark:border-white/10 dark:bg-white/5 dark:text-white/50">
                {ex.tag}
              </span>

              <div className="mb-4 rounded-2xl border border-black/5 bg-black/5 dark:border-white/5 dark:bg-[#09090b]/40 p-4">
                <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-black/40 dark:text-white/30">
                  {t("before")}
                </div>
                <p className="text-[14px] leading-relaxed text-black/50 decoration-black/20 line-through dark:text-white/50 dark:decoration-white/20">
                  {ex.before}
                </p>
              </div>

              <div className="rounded-2xl border border-[#b5462f]/20 bg-[#b5462f]/[0.08] p-4">
                <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-[#b5462f]">
                  {t("after")}
                </div>
                <p className="text-[14px] leading-relaxed text-black/90 dark:text-white/90">{ex.after}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
