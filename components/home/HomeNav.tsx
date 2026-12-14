"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useTranslations } from "next-intl";

export function HomeNav() {
  const [scrolled, setScrolled] = useState(false);
  const t = useTranslations("Nav");

  const LINKS = [
    { href: "/#fitur", label: t("features") },
    { href: "/#cara-kerja", label: t("howItWorks") },
    { href: "/#contoh", label: t("example") },
    { href: "/#harga", label: t("pricing") },
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "border-b border-black/5 bg-white/70 dark:border-white/5 dark:bg-[#09090b]/70 py-3 backdrop-blur-lg"
          : "bg-transparent py-5"
      }`}
    >
      <div className="mx-auto flex max-w-[1200px] items-center justify-between px-6">
        <Link href="/" className="group flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-[#b5462f] to-[#8f3522] shadow-[0_0_15px_rgba(181,70,47,0.35)] transition-shadow duration-300 group-hover:shadow-[0_0_25px_rgba(181,70,47,0.55)]">
            <svg viewBox="0 0 24 24" className="h-4 w-4 text-white" fill="currentColor" aria-hidden="true">
              <path d="M12 1.5 22 12.2h-5.6V21H7.6v-8.8H2z" />
            </svg>
          </span>
          <span className="font-display text-[20px] font-bold tracking-wide text-black dark:text-white">
            Lev<span className="text-[#c6553d]">Up</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="text-sm font-medium text-black/60 dark:text-white/60 transition-colors duration-200 hover:text-black dark:hover:text-white"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <LanguageSwitcher />
          <ThemeToggle />
          <a
            href="#upload"
            className="rounded-full bg-gradient-to-r from-[#b5462f] to-[#8f3522] px-5 py-2 text-[14px] font-medium text-white shadow-[0_0_15px_rgba(181,70,47,0.5)] transition-all duration-300 hover:shadow-[0_0_25px_rgba(181,70,47,0.8)] hover:brightness-110"
          >
            {t("cta")}
          </a>
        </div>
      </div>
    </header>
  );
}
