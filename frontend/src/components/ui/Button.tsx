import type { ButtonHTMLAttributes, CSSProperties } from "react";

export type ButtonVariant = "primary" | "outline" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "icon";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const variantStyles: Record<ButtonVariant, CSSProperties> = {
  primary: {
    backgroundColor: "var(--color-primary)",
    color: "var(--color-primary-contrast)",
  },
  outline: {
    backgroundColor:
      "color-mix(in srgb, var(--color-card-background) 60%, transparent)",
    color: "var(--color-background-contrast)",
    borderColor: "var(--surface-line)",
  },
  ghost: {
    backgroundColor: "transparent",
    color: "var(--text-dim)",
  },
  danger: {
    backgroundColor: "color-mix(in srgb, #f87171 14%, transparent)",
    color: "#fca5a5",
    borderColor: "color-mix(in srgb, #f87171 35%, transparent)",
  },
};

const variantClasses: Record<ButtonVariant, string> = {
  primary: "",
  outline: "border",
  ghost: "",
  danger: "border",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "px-2.5 py-1.5 min-h-9 text-xs rounded-full gap-1.5",
  md: "px-3.5 py-2 text-sm rounded-full gap-2",
  icon: "p-2 rounded-full",
};

/**
 * Shared button primitive (MailCheap-style: named by kind, token-driven).
 * Variants map to the theme variables, so every preset theme restyles it.
 */
export function Button({
  variant = "primary",
  size = "md",
  className = "",
  style,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center font-medium transition hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      style={{ ...variantStyles[variant], ...style }}
      {...props}
    />
  );
}
