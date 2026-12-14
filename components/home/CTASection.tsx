import { useTranslations } from "next-intl";

export function CTASection() {
  const t = useTranslations("CTASection");

  return (
    <section className="relative overflow-hidden py-24">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-[#b5462f]/10 to-transparent" />
      <div className="relative z-10 mx-auto max-w-[1200px] px-6 text-center">
        <h2 className="font-display mb-6 text-[40px] font-extrabold text-black dark:text-white sm:text-[60px]">
          {t("title")}
        </h2>
        <p className="mx-auto mb-10 max-w-[500px] text-[18px] text-black/60 dark:text-white/60">
          {t("desc")}
        </p>
        <a
          href="#upload"
          className="inline-block rounded-full bg-gradient-to-r from-[#b5462f] to-[#8f3522] px-10 py-4 text-[16px] font-semibold text-white shadow-[0_0_30px_rgba(181,70,47,0.3)] transition-all duration-300 hover:shadow-[0_0_40px_rgba(181,70,47,0.5)]"
        >
          {t("btn")}
        </a>
      </div>
    </section>
  );
}
