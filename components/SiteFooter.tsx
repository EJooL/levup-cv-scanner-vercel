import { Brand } from "./Brand";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-stone-200 bg-cream">
      <div className="mx-auto w-full max-w-6xl px-4 py-10">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-xs">
            <Brand />
            <p className="mt-3 text-sm leading-relaxed text-stone-600">
              Scanner CV untuk pelamar Indonesia yang mengincar perusahaan global.
            </p>
          </div>
          <div className="text-sm text-stone-600">
            <p className="font-semibold text-ink">Privasi</p>
            <p className="mt-2 max-w-sm leading-relaxed">
              CV tidak disimpan permanen — dihapus setelah diproses. Analisis gratis berjalan
              tanpa AI; isi CV dikirim ke layanan AI hanya untuk fitur berbayar.
            </p>
          </div>
        </div>
        <div className="mt-8 border-t border-stone-200 pt-5 text-xs text-stone-500">
          © 2026 LevUp. Mode global (standar ATS internasional).
        </div>
      </div>
    </footer>
  );
}
