import Link from "next/link";

/** Panah naik solid — elemen dari logo LevUp. */
export function UpArrow({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12 1.5 22 12.2h-5.6V21H7.6v-8.8H2z" />
    </svg>
  );
}

/**
 * Wordmark LevUp: "Lev" hitam + "Up" terakota + panah naik.
 * Dibuat sebagai teks + SVG (bukan gambar) supaya tajam di semua ukuran.
 */
export function Brand({
  className = "",
  size = "md",
}: {
  className?: string;
  size?: "md" | "lg";
}) {
  const text = size === "lg" ? "text-3xl" : "text-xl";
  const arrow = size === "lg" ? "h-7 w-7" : "h-[1.15rem] w-[1.15rem]";
  return (
    <Link href="/" className={`inline-flex items-center gap-1 ${className}`}>
      <span
        className={`font-brand ${text} font-extrabold leading-none tracking-tight text-ink`}
      >
        Lev<span className="text-brand">Up</span>
      </span>
      <UpArrow className={`${arrow} -translate-y-[2px] text-brand`} />
    </Link>
  );
}
