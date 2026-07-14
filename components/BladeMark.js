import { COLORS } from "@/lib/constants";

// Logo — disque de coupe à 3 lames stylisé, repris tel quel du prototype.
export default function BladeMark({ size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="30" fill={COLORS.primary} />
      <g fill={COLORS.accent}>
        <path d="M32 32 L32 10 A22 22 0 0 1 51 24 Z" />
        <path d="M32 32 L51 24 A22 22 0 0 1 41 49 Z" opacity="0.85" />
        <path d="M32 32 L41 49 A22 22 0 0 1 23 49 Z" opacity="0.7" />
      </g>
      <circle cx="32" cy="32" r="5.5" fill={COLORS.bg} />
    </svg>
  );
}
