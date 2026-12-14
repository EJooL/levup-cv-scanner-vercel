import { useTranslations } from "next-intl";

export function Pricing() {
  const t = useTranslations("Pricing");

  const PLANS = [
    {
      name: t("plans.free.name"),
      price: t("plans.free.price"),
      period: t("plans.free.period"),
      tagline: t("plans.free.tagline"),
      features: [
        t("plans.free.features.0"),
        t("plans.free.features.1"),
        t("plans.free.features.2"),
        t("plans.free.features.3"),
      ],
      cta: t("plans.free.cta"),
      href: "#upload",
      available: true,
      highlight: false,
      isPrimary: true,
    },
    {
      name: t("plans.single.name"),
      price: t("plans.single.price"),
      period: t("plans.single.period"),
      tagline: t("plans.single.tagline"),
      features: [
        t("plans.single.features.0"),
        t("plans.single.features.1"),
        t("plans.single.features.2"),
        t("plans.single.features.3"),
      ],
      cta: t("plans.single.cta"),
      href: "#upload",
      available: false,
      highlight: false,
      isPrimary: false,
    },
    {
      name: t("plans.subscription.name"),
      price: t("plans.subscription.price"),
      period: t("plans.subscription.period"),
      tagline: t("plans.subscription.tagline"),
      features: [
        t("plans.subscription.features.0"),
        t("plans.subscription.features.1"),
        t("plans.subscription.features.2"),
        t("plans.subscription.features.3"),
      ],
      cta: t("plans.subscription.cta"),
      href: "#upload",
      available: false,
      highlight: true,
      isPrimary: false,
    },
    {
      name: t("plans.lifetime.name"),
      price: t("plans.lifetime.price"),
      period: t("plans.lifetime.period"),
      tagline: t("plans.lifetime.tagline"),
      features: [
        t("plans.lifetime.features.0"),
        t("plans.lifetime.features.1"),
        t("plans.lifetime.features.2"),
        t("plans.lifetime.features.3"),
      ],
      cta: t("plans.lifetime.cta"),
      href: "#upload",
      available: false,
      highlight: false,
      isPrimary: false,
    },
  ];
  return (
    <section id="harga" className="relative scroll-mt-16 py-28">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="mb-16 text-center">
          <div className="mb-6 inline-flex items-center rounded-full border border-black/10 bg-black/5 dark:border-white/10 dark:bg-white/5 px-3 py-1">
            <span className="text-[12px] font-medium uppercase tracking-wide text-[#b5462f]">
              {t("badge")}
            </span>
          </div>
          <h2 className="font-display mb-4 text-[36px] font-extrabold text-black dark:text-white sm:text-[48px]">
            {t("title1")}
          </h2>
          <p className="text-[16px] text-black/60 dark:text-white/50">
            {t("desc")}
          </p>
        </div>

        <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {PLANS.map((plan) => (
            <div
              key={plan.name}
              className={`relative flex flex-col rounded-[32px] p-6 xl:p-8 transition-colors duration-300 ${
                plan.highlight
                  ? "border border-black/20 bg-gradient-to-b from-black/5 to-transparent dark:border-white/20 dark:bg-gradient-to-b dark:from-white/10 dark:to-white/5 shadow-[0_0_40px_rgba(181,70,47,0.15)]"
                  : "border border-black/10 bg-black/[0.02] dark:border-white/10 dark:bg-white/[0.02] hover:border-black/20 dark:hover:border-white/20"
              }`}
            >
              {plan.highlight && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-[#b5462f] to-[#8f3522] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-widest text-white shadow-lg">
                  {t("popular")}
                </div>
              )}

              <div className="mb-6 text-[16px] font-semibold text-black/80 dark:text-white/80">{plan.name}</div>

              <div className="mb-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <span className="font-display text-[32px] xl:text-[40px] font-extrabold leading-none text-black dark:text-white whitespace-nowrap">
                  {plan.price}
                </span>
                {plan.period && (
                  <span className="text-[14px] font-medium text-black/40 dark:text-white/40 whitespace-nowrap">{plan.period}</span>
                )}
              </div>

              <div className="font-code mb-8 text-[12px] text-[#b5462f]">{plan.tagline}</div>

              <ul className="mb-10 flex-1 space-y-4">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-3">
                    <span className="mt-0.5 grid h-5 w-5 flex-none place-items-center rounded-full bg-black/5 dark:bg-white/5">
                      <svg
                        className={`h-3 w-3 ${plan.highlight ? "text-[#b5462f]" : "text-black/40 dark:text-white/40"}`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={3}
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    </span>
                    <span className="text-[14px] text-black/70 dark:text-white/70">{f}</span>
                  </li>
                ))}
              </ul>

              {plan.available ? (
                <a
                  href={plan.href}
                  className={`w-full rounded-full py-4 text-center text-[14px] font-semibold transition-all duration-300 ${
                    plan.isPrimary
                      ? "bg-gradient-to-r from-[#b5462f] to-[#8f3522] text-white shadow-[0_0_15px_rgba(181,70,47,0.5)] hover:shadow-[0_0_25px_rgba(181,70,47,0.8)] hover:brightness-110"
                      : plan.highlight
                        ? "bg-black text-white hover:bg-black/80 dark:bg-white dark:text-[#09090b] dark:hover:bg-gray-200"
                        : "border border-black/10 bg-black/5 text-black hover:bg-black/10 dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
                  }`}
                >
                  {plan.cta}
                </a>
              ) : (
                <span className="w-full cursor-not-allowed rounded-full border border-black/10 bg-black/5 py-4 text-center text-[14px] font-semibold text-black/40 dark:border-white/10 dark:bg-white/5 dark:text-white/40">
                  {plan.cta}
                </span>
              )}
            </div>
          ))}
        </div>

        <p className="mt-10 text-center text-[13px] text-black/40 dark:text-white/30">
          {t("footerNote")}
        </p>
      </div>
    </section>
  );
}
