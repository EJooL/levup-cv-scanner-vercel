"use client";

import { usePathname, useRouter } from "@/i18n/routing";
import { useLocale } from "next-intl";

export function LanguageSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  const toggleLocale = () => {
    const nextLocale = locale === "id" ? "en" : "id";
    router.replace(pathname, { locale: nextLocale });
  };

  return (
    <button
      onClick={toggleLocale}
      className="group flex h-9 items-center justify-center rounded-full border border-black/10 bg-black/5 px-3 text-xs font-semibold text-black transition-all duration-200 hover:bg-black/10 dark:border-white/10 dark:bg-white/10 dark:text-white dark:hover:bg-white/20"
      aria-label="Toggle language"
    >
      <span className={locale === "id" ? "text-black dark:text-white" : "text-black/40 dark:text-white/40"}>ID</span>
      <span className="mx-1 text-black/20 dark:text-white/20">/</span>
      <span className={locale === "en" ? "text-black dark:text-white" : "text-black/40 dark:text-white/40"}>EN</span>
    </button>
  );
}
