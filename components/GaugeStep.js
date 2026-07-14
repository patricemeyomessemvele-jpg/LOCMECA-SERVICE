import { COLORS } from "@/lib/constants";

// Indicateur d'étape façon jauge de machine (RPM/carburant), repris du prototype.
export default function GaugeStep({ step, total, label }) {
  const pct = step / total;
  const angle = -90 + pct * 180;
  const ticks = Array.from({ length: total }, (_, i) => i);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
      <svg width="180" height="104" viewBox="0 0 180 104" aria-hidden="true">
        <path
          d="M 12 96 A 78 78 0 0 1 168 96"
          fill="none"
          stroke={COLORS.line}
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d="M 12 96 A 78 78 0 0 1 168 96"
          fill="none"
          stroke={COLORS.accent}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={`${pct * 245} 245`}
          style={{ transition: "stroke-dasharray 0.4s ease" }}
        />
        {ticks.map((i) => {
          const tAngle = -90 + ((i + 0.5) / total) * 180;
          const rad = (tAngle * Math.PI) / 180;
          const x1 = 90 + 62 * Math.cos(rad);
          const y1 = 96 + 62 * Math.sin(rad);
          const x2 = 90 + 72 * Math.cos(rad);
          const y2 = 96 + 72 * Math.sin(rad);
          return (
            <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={COLORS.textLight} strokeWidth="2" />
          );
        })}
        <line
          x1="90"
          y1="96"
          x2={90 + 52 * Math.cos((angle * Math.PI) / 180)}
          y2={96 + 52 * Math.sin((angle * Math.PI) / 180)}
          stroke={COLORS.primary}
          strokeWidth="4"
          strokeLinecap="round"
          style={{ transition: "all 0.4s ease" }}
        />
        <circle cx="90" cy="96" r="6" fill={COLORS.primary} />
      </svg>
      <div
        style={{
          fontFamily: "var(--font-jetbrains-mono)",
          fontSize: 13,
          fontWeight: 700,
          color: COLORS.accent,
          letterSpacing: 1,
        }}
      >
        ÉTAPE {step} / {total}
      </div>
      <div
        style={{
          fontFamily: "var(--font-barlow-condensed)",
          fontSize: 15,
          fontWeight: 700,
          textTransform: "uppercase",
          letterSpacing: 1,
          color: COLORS.text,
        }}
      >
        {label}
      </div>
    </div>
  );
}
