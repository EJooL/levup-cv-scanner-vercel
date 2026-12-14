import { MODES } from "@/lib/modes";
import type { ModeId } from "@/lib/types";

/**
 * Pemilih mode. Mode global aktif; mode lokal ditampilkan sebagai "segera
 * hadir" (disabled). Struktur toggle sudah siap sehingga aktivasi mode lokal
 * nanti tinggal set active=true di lib/modes.ts.
 *
 * Presentational untuk sekarang (hanya satu mode aktif) — belum perlu state.
 */
export function ModeSwitcher({ selected = "global" }: { selected?: ModeId }) {
  return (
    <div className="w-full">
      <div
        className="grid grid-cols-2 gap-1 rounded-xl border border-stone-200 bg-white p-1"
        role="group"
        aria-label="Pilih mode analisis"
      >
        {(Object.keys(MODES) as ModeId[]).map((id) => {
          const mode = MODES[id];
          const isSelected = mode.active && id === selected;
          return (
            <button
              key={id}
              type="button"
              disabled={!mode.active}
              aria-pressed={isSelected}
              className={[
                "relative flex flex-col items-start gap-0.5 rounded-lg px-3 py-2 text-left transition",
                isSelected
                  ? "bg-brand text-white shadow-sm"
                  : mode.active
                    ? "text-stone-700 hover:bg-stone-100"
                    : "cursor-not-allowed text-stone-400",
              ].join(" ")}
            >
              <span className="flex items-center gap-1.5 text-sm font-medium">
                {mode.label}
                {!mode.active && (
                  <span className="rounded-full bg-stone-100 px-1.5 py-0.5 text-[10px] font-medium text-stone-500">
                    Segera hadir
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-xs leading-relaxed text-stone-500">
        {MODES[selected].tagline}
      </p>
    </div>
  );
}
