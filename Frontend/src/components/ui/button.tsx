import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "accent";
  loading?: boolean;
  children: ReactNode;
};

export function Button({ variant = "primary", loading = false, className, children, disabled, ...props }: Props) {
  return (
    <button className={cn("button", variant === "secondary" && "button-secondary", variant === "accent" && "button-accent", className)} disabled={disabled || loading} {...props}>
      {loading ? "Please wait…" : children}
    </button>
  );
}
