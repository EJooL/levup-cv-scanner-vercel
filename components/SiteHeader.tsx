import { Brand } from "./Brand";
import { MODES } from "@/lib/modes";

const NAV = [
  { href: "/#periksa", label: "Yang diperiksa" },
  { href: "/#cara-kerja", label: "Cara kerja" },
  { href: "/#harga", label: "Gratis vs berbayar" },
  { href: "/#faq", label: "FAQ" },
];

/** Header global. Menampilkan mode aktif (Global) sebagai badge. */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-stone-200/80 bg-white/85 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4">
        <div className="flex items-center gap-2">
          <Brand />
          <span className="rounded-full bg-stone-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-stone-500">
            Beta
          </span>
        </div>

        <nav className="hidden items-center gap-6 lg:flex">
          {NAV.map((n) => (
            <a
              key={n.href}
              href={n.href}
              className="text-sm text-stone-600 transition hover:text-ink"
            >
              {n.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <span className="hidden items-center gap-1.5 rounded-full border border-brand-border bg-brand-soft px-3 py-1 text-xs font-medium text-brand sm:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-brand" />
            Mode {MODES.global.label}
          </span>
          <a
            href="/#upload"
            className="rounded-lg bg-ink px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-stone-800"
          >
            Analisis CV
          </a>
        </div>
      </div>
    </header>
  );
}
