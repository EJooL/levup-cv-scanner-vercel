import { IdCard, FileText, Target, TrendingUp, Globe, BarChart } from "lucide-react";
import { useTranslations } from "next-intl";

export function Features() {
  const t = useTranslations("Features");

  const FEATURES = [
    {
      icon: <IdCard className="h-6 w-6 text-[#b5462f]" />,
      title: t("list.0.title"),
      desc: t("list.0.desc"),
    },
    {
      icon: <FileText className="h-6 w-6 text-[#b5462f]" />,
      title: t("list.1.title"),
      desc: t("list.1.desc"),
    },
    {
      icon: <Target className="h-6 w-6 text-[#b5462f]" />,
      title: t("list.2.title"),
      desc: t("list.2.desc"),
    },
    {
      icon: <TrendingUp className="h-6 w-6 text-[#b5462f]" />,
      title: t("list.3.title"),
      desc: t("list.3.desc"),
    },
    {
      icon: <Globe className="h-6 w-6 text-[#b5462f]" />,
      title: t("list.4.title"),
      desc: t("list.4.desc"),
    },
    {
      icon: <BarChart className="h-6 w-6 text-[#b5462f]" />,
      title: t("list.5.title"),
      desc: t("list.5.desc"),
    },
  ];

  return (
    <section id="fitur" className="scroll-mt-16 bg-black/5 dark:bg-[#18181b]/30 py-28 transition-colors duration-300">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="mb-16 flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
          <div>
            <div className="mb-6 inline-flex items-center rounded-full border border-black/10 bg-black/5 dark:border-white/10 dark:bg-white/5 px-3 py-1">
              <span className="text-[12px] font-medium uppercase tracking-wide text-[#b5462f]">
                {t("badge")}
              </span>
            </div>
            <h2 className="font-display text-[36px] font-extrabold text-black dark:text-white sm:text-[48px]">
              {t("title")}
            </h2>
          </div>
          <p className="max-w-[400px] text-[16px] leading-relaxed text-black/60 dark:text-white/60">
            {t("desc")}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="group rounded-[24px] border border-black/10 bg-black/[0.02] dark:border-white/10 dark:bg-white/[0.02] p-8 transition-all duration-300 hover:border-black/20 hover:bg-black/[0.04] dark:hover:border-white/20 dark:hover:bg-white/[0.04]"
            >
              <div className="mb-8 grid h-12 w-12 place-items-center rounded-2xl border border-black/10 bg-black/5 dark:border-white/10 dark:bg-white/5 text-2xl transition-transform duration-300 group-hover:scale-110">
                {f.icon}
              </div>
              <h3 className="mb-3 text-[18px] font-semibold text-black dark:text-white">{f.title}</h3>
              <p className="text-[14px] leading-relaxed text-black/50 dark:text-white/50">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
