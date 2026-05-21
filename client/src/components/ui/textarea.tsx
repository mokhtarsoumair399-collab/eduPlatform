import { forwardRef, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn(
        "min-h-28 w-full resize-y rounded-lg border border-white/15 bg-black/20 px-3 py-3 text-white outline-none placeholder:text-white/35 focus:border-mint/70",
        className,
      )}
      {...props}
    />
  ),
);
Textarea.displayName = "Textarea";
