import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        "h-11 w-full rounded-lg border border-white/15 bg-black/20 px-3 text-white outline-none placeholder:text-white/35 focus:border-mint/70",
        className,
      )}
      {...props}
    />
  ),
);
Input.displayName = "Input";
