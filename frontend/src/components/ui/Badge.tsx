import type { HTMLAttributes } from "react";

export type BadgeTone = "neutral" | "success" | "warning" | "danger" | "primary";

const toneStyles: Record<BadgeTone, React.CSSProperties> = {
  neutral: {
    color: "var(--text-dim)",
    backgroundColor:
      "color-mix(in srgb, var(--color-background-contrast) 8%, transparent)",
    borderColor: "var(--surface-line)",
  },
  success: {
    color: "#34d399",
    backgroundColor: "color-mix(in srgb, #34d399 14%, transparent)",
    borderColor: "color-mix(in srgb, #34d399 35%, transparent)",
  },
  warning: {
    color: "#fbbf24",
    backgroundColor: "color-mix(in srgb, #fbbf24 14%, transparent)",
    borderColor: "color-mix(in srgb, #fbbf24 35%, transparent)",
  },
  danger: {
    color: "#f87171",
    backgroundColor: "color-mix(in srgb, #f87171 14%, transparent)",
    borderColor: "color-mix(in srgb, #f87171 35%, transparent)",
  },
  primary: {
    color: "var(--color-primary)",
    backgroundColor:
      "color-mix(in srgb, var(--color-primary) 12%, transparent)",
    borderColor: "color-mix(in srgb, var(--color-primary) 35%, transparent)",
  },
};

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

/** Small status/label pill. Tone carries meaning; text stays sentence-case. */
export function Badge({ tone = "neutral", className = "", style, ...props }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium ${className}`}
      style={{ ...toneStyles[tone], ...style }}
      {...props}
    />
  );
}
