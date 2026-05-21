import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Badge({ className, ...props }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        "inline-flex max-w-full items-center rounded-full border border-white/10 bg-white/[0.08] px-2.5 py-1 text-xs text-white/75",
        className,
      )}
      {...props}
    />
  );
}
