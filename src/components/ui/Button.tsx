import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "ghost" | "gold";

const base =
  "inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-base font-bold " +
  "transition-[transform,background-color,box-shadow,opacity] duration-150 active:scale-[0.97] " +
  "disabled:cursor-not-allowed disabled:opacity-55 disabled:active:scale-100 select-none";

const variants: Record<Variant, string> = {
  primary:
    "bg-teal-600 text-white shadow-[0_4px_0_0_var(--color-teal-700)] hover:bg-teal-500 active:shadow-[0_1px_0_0_var(--color-teal-700)] active:translate-y-[2px]",
  gold:
    "bg-gold-300 text-ink shadow-[0_4px_0_0_var(--color-gold-500)] hover:bg-gold-200 active:shadow-[0_1px_0_0_var(--color-gold-500)] active:translate-y-[2px]",
  secondary:
    "bg-white/90 text-ink ring-2 ring-lilac-300 hover:bg-lilac-100",
  ghost: "bg-transparent text-ink-soft underline-offset-4 hover:underline",
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

export function Button({ variant = "primary", className = "", type = "button", ...rest }: ButtonProps) {
  return <button type={type} className={`${base} ${variants[variant]} ${className}`} {...rest} />;
}
