import { useTranslations } from "next-intl";

export function HowItWorks() {
  const t = useTranslations("HowItWorks");

  const STEPS = [
    {
      number: "01",
      title: t("steps.0.title"),
      desc: t("steps.0.desc"),
    },
    {
      number: "02",
      title: t("steps.1.title"),
      desc: t("steps.1.desc"),
    },
    {
      number: "03",
      title: t("steps.2.title"),
      desc: t("steps.2.desc"),
    },
  ];

  return (
    <section id="cara-kerja" className="relative scroll-mt-16 py-28">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="mb-16 text-center">
          <div className="mb-6 inline-flex items-center rounded-full border border-black/10 bg-black/5 dark:border-white/10 dark:bg-white/5 px-3 py-1">
            <span className="text-[12px] font-medium uppercase tracking-wide text-[#b5462f]">
              {t("badge")}
            </span>
          </div>
          <h2 className="font-display text-[36px] font-extrabold text-black dark:text-white sm:text-[48px]">
            {t("title1")} <br /> {t("title2")}
          </h2>
          <p className="mx-auto mt-6 max-w-[600px] text-[16px] text-black/60 dark:text-white/60">
            {t("desc")}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {STEPS.map((step) => (
            <div
              key={step.number}
              className="group relative overflow-hidden rounded-[32px] border border-black/10 bg-black/[0.02] dark:border-white/10 dark:bg-[#18181b]/50 p-10 transition-all duration-300 hover:border-black/20 hover:bg-black/[0.04] dark:hover:border-white/20 dark:hover:bg-[#18181b]"
            >
              <div className="absolute right-0 top-0 h-32 w-32 -translate-y-1/2 translate-x-1/2 rounded-full bg-[#b5462f]/10 blur-3xl transition-colors duration-500 group-hover:bg-[#b5462f]/20" />
              <div className="font-display mb-8 text-[64px] font-black leading-none text-[#8f3522]/80 transition-colors duration-300 group-hover:text-[#8f3522]">
                {step.number}
              </div>
              <h3 className="mb-4 text-[22px] font-semibold text-black dark:text-white">{step.title}</h3>
              <p className="text-[15px] leading-relaxed text-black/60 dark:text-white/60">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
