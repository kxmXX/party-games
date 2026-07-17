import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/utils/cn";

type Variant = "primary" | "secondary" | "ghost" | "danger";

const variants: Record<Variant, string> = {
  primary: "bg-white text-zinc-950 shadow-[0_0_32px_rgba(255,77,141,0.22)] hover:bg-pink-100",
  secondary: "border border-white/12 bg-white/8 text-white hover:bg-white/14",
  ghost: "text-zinc-200 hover:bg-white/10",
  danger: "border border-red-400/35 bg-red-500/14 text-red-100 hover:bg-red-500/22",
};

export function Button({
  className,
  variant = "primary",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      className={cn(
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-pink-300/70 disabled:cursor-not-allowed disabled:opacity-45",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
