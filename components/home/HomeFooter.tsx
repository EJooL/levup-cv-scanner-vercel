import { useTranslations } from "next-intl";

export function HomeFooter() {
  const t = useTranslations("HomeFooter");

  const PRODUK = [
    { href: "/#fitur", label: t("links.0") },
    { href: "/#cara-kerja", label: t("links.1") },
    { href: "/#contoh", label: t("links.2") },
    { href: "/#harga", label: t("links.3") },
  ];

  return (
    <footer className="border-t border-black/5 bg-white dark:border-white/5 dark:bg-[#09090b] pb-12 pt-24 transition-colors duration-300">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="mb-16 grid grid-cols-1 gap-12 sm:grid-cols-2 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="mb-5 flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-[#b5462f] to-[#8f3522]">
                <svg viewBox="0 0 24 24" className="h-4 w-4 text-white" fill="currentColor" aria-hidden="true">
                  <path d="M12 1.5 22 12.2h-5.6V21H7.6v-8.8H2z" />
                </svg>
              </span>
              <span className="font-display text-[18px] font-bold tracking-wide text-black dark:text-white">
                Lev<span className="text-[#c6553d]">Up</span>
              </span>
            </div>
            <p className="max-w-[300px] text-[14px] leading-relaxed text-black/50 dark:text-white/40">
              {t("desc")}
            </p>
          </div>

          <div>
            <div className="mb-6 text-[12px] font-semibold uppercase tracking-widest text-black/80 dark:text-white/80">
              {t("product")}
            </div>
            <ul className="space-y-4">
              {PRODUK.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    className="text-[14px] text-black/50 hover:text-black dark:text-white/40 transition-colors duration-200 dark:hover:text-white"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="mb-6 text-[12px] font-semibold uppercase tracking-widest text-black/80 dark:text-white/80">
              {t("privacyTitle")}
            </div>
            <p className="text-[13px] leading-relaxed text-black/50 dark:text-white/40">
              {t("privacyDesc")}
            </p>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 border-t border-black/5 dark:border-white/5 pt-8 md:flex-row">
          <span className="text-[13px] text-black/40 dark:text-white/30">
            {t("copyright")}
          </span>
          <span className="flex items-center gap-1.5 text-[13px] text-black/40 dark:text-white/30">
            {t("globalMode")}
          </span>
        </div>
      </div>
    </footer>
  );
}
