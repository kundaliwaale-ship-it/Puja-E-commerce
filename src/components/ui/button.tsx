import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "outline" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-crimson text-white hover:bg-crimson-hover border border-transparent shadow-xs",
  secondary:
    "bg-saffron text-white hover:bg-saffron-hover border border-transparent shadow-xs",
  outline:
    "bg-card text-foreground border border-border hover:border-foreground/25 hover:bg-surface",
  ghost:
    "bg-transparent text-secondary hover:bg-surface hover:text-foreground border border-transparent",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-8 px-3.5 text-xs tracking-[0.01em] sm:h-9",
  md: "h-9 px-4 text-xs sm:h-10 sm:px-5 sm:text-sm",
  lg: "h-10 px-5 text-sm sm:h-12 sm:px-7 sm:text-[15px]",
};

export function Button({
  className,
  variant = "primary",
  size = "md",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full font-medium transition-all duration-150 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
      {...props}
    />
  );
}
