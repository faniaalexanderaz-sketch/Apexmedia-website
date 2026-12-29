"use client";
import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "quiet";
type Size = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-medium transition-[background-color,border-color,color,transform] duration-150 ease-[var(--ease-soft)] active:translate-y-px disabled:opacity-45 disabled:active:translate-y-0 select-none text-left";
const variants: Record<Variant, string> = {
  primary: "on-pine bg-pine text-on-pine hover:bg-[color-mix(in_srgb,var(--pine)_88%,white)] border border-transparent",
  secondary: "bg-surface text-ink border border-line-strong hover:border-ink-2 hover:bg-sunk/40",
  ghost: "text-ink hover:bg-sunk border border-transparent",
  quiet: "text-ink-2 hover:text-ink hover:bg-sunk border border-transparent",
  danger: "bg-bad text-white hover:opacity-90 border border-transparent",
};
const sizes: Record<Size, string> = {
  sm: "min-h-9 px-3.5 py-1.5 text-[13px]",
  md: "min-h-11 px-5 py-2 text-[15px]",
  lg: "min-h-13 px-6 py-2.5 text-base",
};

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size; icon?: ReactNode };

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button({ variant = "secondary", size = "md", icon, className = "", children, type = "button", ...rest }, ref) {
  return (
    <button ref={ref} type={type} className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...rest}>
      {icon ? <span className="shrink-0" aria-hidden="true">{icon}</span> : null}
      {children}
    </button>
  );
});

export function LinkButtonClass(variant: Variant = "secondary", size: Size = "md") {
  return `${base} ${variants[variant]} ${sizes[size]}`;
}

/** Pulsante solo icona, area di tocco 44px */
export const IconButton = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement> & { label: string }>(function IconButton({ label, className = "", children, type = "button", ...rest }, ref) {
  return (
    <button
      ref={ref}
      type={type}
      aria-label={label}
      title={label}
      className={`inline-flex size-11 shrink-0 items-center justify-center rounded-full text-ink-2 transition-colors duration-150 hover:bg-sunk hover:text-ink ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
});
