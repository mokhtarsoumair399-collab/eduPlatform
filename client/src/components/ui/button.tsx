import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "default" | "ghost" | "outline" | "danger";
  size?: "default" | "icon" | "sm";
};

export const Button = forwardRef<HTMLButtonElement, Props>(
  ({ className, variant = "default", size = "default", ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint disabled:pointer-events-none disabled:opacity-50",
        variant === "default" && "bg-mint text-slate-950 hover:bg-mint/90",
        variant === "ghost" && "text-white/75 hover:bg-white/10 hover:text-white",
        variant === "outline" && "border border-white/15 bg-white/[0.04] text-white hover:bg-white/10",
        variant === "danger" && "bg-coral text-slate-950 hover:bg-coral/90",
        size === "default" && "h-11 px-4",
        size === "sm" && "h-9 px-3 text-sm",
        size === "icon" && "h-10 w-10 shrink-0",
        className,
      )}
      {...props}
    />
  ),
);
Button.displayName = "Button";
