import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "outline";
  size?: "sm" | "md" | "lg";
  href?: string;
}

export function Button({
  children,
  className,
  variant = "primary",
  size = "md",
  href,
  ...props
}: ButtonProps) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#030712] disabled:opacity-50 disabled:pointer-events-none cursor-pointer";

  const variants = {
    primary:
      "bg-gradient-brand text-[#F5F7FF] shadow-[0_0_22px_-6px_rgba(59,130,246,0.55)] hover:brightness-110 hover:-translate-y-0.5 active:translate-y-0",
    secondary:
      "bg-[#0B1226] border border-white/15 text-[#F5F7FF] hover:border-cyan-400/50 hover:bg-[#111a36] hover:-translate-y-0.5",
    outline:
      "border border-white/20 text-[#F5F7FF] hover:border-cyan-400 hover:text-cyan-300",
    ghost:
      "text-[#C3C9E0] hover:text-[#F5F7FF] hover:bg-white/10",
  };

  // Every size guarantees >= 44px touch height
  const sizes = {
    sm: "min-h-[44px] px-4 py-2 text-sm sm:text-base",
    md: "min-h-[44px] px-5 py-2.5 text-base",
    lg: "min-h-[48px] px-7 py-3 text-base",
  };

  const classes = cn(base, variants[variant], sizes[size], className);

  if (href) {
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <button className={classes} {...props}>
      {children}
    </button>
  );
}
