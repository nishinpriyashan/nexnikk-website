import React from "react";
import { cn } from "@/lib/utils";

interface NexNikkLogoProps {
  className?: string;
  showText?: boolean;
  showTagline?: boolean;
  size?: "sm" | "md" | "lg";
}

/**
 * Vector recreation of the NexNikk curved infinity + dual-N mark with glowing cyan node.
 */
export function NexNikkLogo({
  className,
  showText = true,
  showTagline = false,
  size = "md",
}: NexNikkLogoProps) {
  const iconSizes = {
    sm: "h-9 w-16",
    md: "h-11 w-20",
    lg: "h-16 w-28",
  };

  return (
    <div className={cn("inline-flex items-center gap-3 select-none", className)}>
      <svg
        viewBox="0 0 180 96"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={cn(iconSizes[size], "shrink-0 drop-shadow-[0_0_16px_rgba(34,211,238,0.4)]")}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="nexnikk-grad" x1="12" y1="48" x2="168" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#3b82f6" />
            <stop offset="45%" stopColor="#8b5cf6" />
            <stop offset="78%" stopColor="#3b82f6" />
            <stop offset="100%" stopColor="#22d3ee" />
          </linearGradient>
          <filter id="cyan-glow" x="115" y="-5" width="44" height="44" filterUnits="userSpaceOnUse">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Left & Right Stylized N pillars inside infinity */}
        <path
          d="M44 68V28L72 68V28"
          stroke="url(#nexnikk-grad)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M108 68V28L136 68V28"
          stroke="url(#nexnikk-grad)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Continuous curved infinity ribbon */}
        <path
          d="M48 18C26 18 14 31 14 48C14 65 26 78 48 78C72 78 82 58 90 48C98 38 108 18 132 18C154 18 166 31 166 48C166 65 154 78 132 78C108 78 98 58 90 48C82 38 72 18 48 18Z"
          stroke="url(#nexnikk-grad)"
          strokeWidth="12"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Glowing cyan node on top-right curve */}
        <g filter="url(#cyan-glow)">
          <circle cx="137" cy="17" r="7.5" fill="#030712" stroke="#22d3ee" strokeWidth="3.5" />
          <circle cx="137" cy="17" r="2.2" fill="#67e8f9" />
        </g>
      </svg>

      {showText && (
        <div className="flex flex-col leading-none">
          <span
            className={cn(
              "font-bold tracking-tight text-[#F5F7FF]",
              size === "sm" && "text-xl sm:text-2xl",
              size === "md" && "text-2xl",
              size === "lg" && "text-3xl sm:text-4xl"
            )}
          >
            Nex<span className="text-gradient">Nikk</span>
          </span>
          {showTagline && (
            <span className="mt-1 text-[11px] font-medium tracking-[0.16em] uppercase text-[#C3C9E0]">
              Innovate • Intelligence • Infinity
            </span>
          )}
        </div>
      )}
    </div>
  );
}
