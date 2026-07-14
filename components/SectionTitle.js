import { COLORS } from "@/lib/constants";

export default function SectionTitle({ children }) {
  return (
    <h3
      style={{
        fontFamily: "var(--font-barlow-condensed)",
        fontWeight: 700,
        fontSize: 16,
        textTransform: "uppercase",
        letterSpacing: 0.5,
        color: COLORS.primary,
        marginTop: 0,
        marginBottom: 14,
      }}
    >
      {children}
    </h3>
  );
}
