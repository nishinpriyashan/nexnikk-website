"use client";

import React from "react";
import dynamic from "next/dynamic";
import { GlassCard } from "@/components/ui/GlassCard";
import { TechLogo, type TechBrandKey } from "@/components/ui/TechLogo";
import { useDeviceMotionPrefs } from "@/components/three/useDeviceMotionPrefs";

const TechOrbitCanvas = dynamic(
  () => import("@/components/three/TechOrbitCanvas"),
  { ssr: false }
);

const coreStack: Array<{ brand: TechBrandKey; label: string }> = [
  { brand: "flutter", label: "Flutter" },
  { brand: "kotlin", label: "Kotlin" },
  { brand: "nextjs", label: "Next.js" },
  { brand: "react", label: "React" },
  { brand: "typescript", label: "TypeScript" },
  { brand: "firebase", label: "Firebase" },
  { brand: "threejs", label: "Three.js" },
  { brand: "tailwind", label: "Tailwind" },
  { brand: "gsap", label: "GSAP" },
  { brand: "gemini", label: "Gemini AI" },
];

export function TechOrbitWrapper() {
  const { ready, hasWebGL, isMobile, prefersReducedMotion } = useDeviceMotionPrefs();
  const show3D = ready && hasWebGL && !prefersReducedMotion;

  return (
    <GlassCard className="relative h-[340px] sm:h-[400px] overflow-hidden p-4" hoverEffect={false}>
      {show3D ? (
        <div className="relative h-full w-full">
          <TechOrbitCanvas isMobile={isMobile} />
          <div className="pointer-events-none absolute inset-x-3 bottom-3 flex flex-wrap justify-center gap-1.5">
            {coreStack.map((tech) => (
              <span
                key={tech.brand}
                className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/25 bg-[#030712]/85 px-2.5 py-1 text-[11px] font-semibold text-[#F5F7FF] backdrop-blur-md"
              >
                <TechLogo brand={tech.brand} className="h-3.5 w-3.5" monochrome />
                {tech.label}
              </span>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex h-full flex-col items-center justify-center gap-4 text-center px-2">
          <p className="text-sm font-semibold uppercase tracking-widest text-cyan-300">
            Our Core Stack
          </p>
          <div className="flex flex-wrap justify-center gap-2.5 max-w-md">
            {coreStack.map((tech) => (
              <span
                key={tech.brand}
                className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-[#030712]/80 px-3.5 py-1.5 text-sm font-semibold text-[#F5F7FF]"
              >
                <TechLogo brand={tech.brand} className="h-4 w-4" />
                {tech.label}
              </span>
            ))}
          </div>
        </div>
      )}
    </GlassCard>
  );
}
