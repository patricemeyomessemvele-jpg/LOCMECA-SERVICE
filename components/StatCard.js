import { COLORS } from "@/lib/constants";

export default function StatCard({ label, value, accent }) {
  return (
    <div
      style={{
        background: COLORS.card,
        border: `1px solid ${COLORS.line}`,
        borderTop: `4px solid ${accent || COLORS.primary}`,
        borderRadius: 10,
        padding: "16px 14px",
        textAlign: "center",
      }}
    >
      <div
        style={{
          fontFamily: "var(--font-jetbrains-mono)",
          fontWeight: 700,
          fontSize: 30,
          color: accent || COLORS.primary,
          lineHeight: 1,
        }}
      >
        {value}
      </div>
      <div
        style={{
          fontFamily: "var(--font-barlow-condensed)",
          fontSize: 13,
          textTransform: "uppercase",
          letterSpacing: 0.5,
          color: COLORS.textLight,
          marginTop: 4,
        }}
      >
        {label}
      </div>
    </div>
  );
}
