import type { HTMLAttributes } from "react";
import { cn } from "@/utils/cn";

export function Panel({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <section
      className={cn(
        "rounded-lg border border-white/10 bg-zinc-950/62 shadow-[0_24px_80px_rgba(0,0,0,0.36)] backdrop-blur-xl",
        className,
      )}
      {...props}
    />
  );
}
