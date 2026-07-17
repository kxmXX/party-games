import type { InputHTMLAttributes, SelectHTMLAttributes } from "react";
import { cn } from "@/utils/cn";

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="grid gap-2 text-sm text-zinc-300">
      <span>{label}</span>
      {children}
    </label>
  );
}

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={cn(
        "min-h-11 rounded-lg border border-white/10 bg-black/35 px-3 text-white outline-none transition focus:border-pink-300/70 focus:ring-2 focus:ring-pink-300/20",
        props.className,
      )}
    />
  );
}

export function Select(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={cn(
        "min-h-11 rounded-lg border border-white/10 bg-black/70 px-3 text-white outline-none transition focus:border-pink-300/70 focus:ring-2 focus:ring-pink-300/20",
        props.className,
      )}
    />
  );
}
