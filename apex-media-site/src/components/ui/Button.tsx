import type { ButtonHTMLAttributes, AnchorHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "secondary" | "dark" | "link";
type Size = "lg" | "md" | "sm";

const base = "inline-flex items-center justify-center gap-2 font-sans font-bold select-none transition-colors duration-150";
const pieno = "rounded-sm whitespace-nowrap active:translate-y-px";

const variants: Record<Variant, string> = {
  primary: `${pieno} bg-giallo text-ink hover:bg-ink hover:text-giallo`,
  dark: `${pieno} bg-ink text-surface hover:bg-giallo hover:text-ink`,
  secondary: `${pieno} border-[1.5px] border-ink text-ink hover:bg-ink hover:text-surface`,
  link: "min-h-12 text-ink underline decoration-2 underline-offset-[6px] hover:decoration-giallo",
};

const sizes: Record<Size, string> = {
  lg: "min-h-15 px-7 text-[18px] sm:text-[19px]",
  md: "min-h-13 px-6 text-[17px]",
  sm: "min-h-12 px-5 text-[16px]",
};

type Common = { variant?: Variant; size?: Size; className?: string; children: ReactNode };
type AnchorProps = Common & AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };
type ButtonProps = Common & ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined };

export function Button(props: AnchorProps | ButtonProps) {
  const { variant = "primary", size = "md", className = "", children, ...rest } = props;
  const cls = `${base} ${variants[variant]} ${variant === "link" ? "text-[17px] sm:text-[18px]" : sizes[size]} ${className}`;
  if ("href" in rest && typeof rest.href === "string") {
    return (
      <a {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)} className={cls}>
        {children}
      </a>
    );
  }
  return (
    <button type="button" {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)} className={cls}>
      {children}
    </button>
  );
}
