/**
 * Cincin skor 0-100 (SVG). Presentational, tanpa hooks — aman dipakai di
 * server maupun client component.
 */

function bandColor(score: number): string {
  if (score >= 80) return "#059669"; // emerald-600
  if (score >= 60) return "#ca8a04"; // yellow-600
  if (score >= 40) return "#ea580c"; // orange-600
  return "#dc2626"; // red-600
}

function bandLabel(score: number): string {
  if (score >= 80) return "Siap kirim";
  if (score >= 60) return "Perlu polesan";
  if (score >= 40) return "Perlu perbaikan";
  return "Berisiko tersaring";
}

export function ScoreRing({
  score,
  size = 160,
}: {
  score: number;
  size?: number;
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const stroke = 12;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const dash = (clamped / 100) * circumference;
  const color = bandColor(clamped);

  return (
    <div
      className="relative inline-grid place-items-center"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`Skor CV ${clamped} dari 100 — ${bandLabel(clamped)}`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circumference}`}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-4xl font-bold tabular-nums" style={{ color }}>
          {clamped}
        </span>
        <span className="text-xs text-white/40">/ 100</span>
      </div>
    </div>
  );
}

export { bandLabel, bandColor };
