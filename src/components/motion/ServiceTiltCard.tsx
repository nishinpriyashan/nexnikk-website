"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, RotateCw } from "lucide-react";
import { ServiceItem } from "@/types";
import { ServiceIcon } from "@/components/ui/ServiceIcon";
import { TechLogo } from "@/components/ui/TechLogo";
import { useDeviceMotionPrefs } from "@/components/three/useDeviceMotionPrefs";

/**
 * Interactive 3D tilt + flip card for NexNikk services (dark-mode only #0B1226).
 */
export function ServiceTiltCard({ service }: { service: ServiceItem }) {
  const { isMobile, prefersReducedMotion } = useDeviceMotionPrefs();
  const [flipped, setFlipped] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const enableTilt = !isMobile && !prefersReducedMotion && !flipped;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!enableTilt) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -py * 8, y: px * 8 });
  };

  const resetTilt = () => setTilt({ x: 0, y: 0 });

  return (
    <div
      className="relative h-full min-h-[340px]"
      style={{ perspective: "1100px" }}
      onMouseMove={handleMouseMove}
      onMouseLeave={resetTilt}
    >
      <div
        className="relative h-full w-full transition-transform duration-500"
        style={{
          transformStyle: "preserve-3d",
          transform: prefersReducedMotion
            ? undefined
            : flipped
              ? "rotateY(180deg)"
              : `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        }}
      >
        {/* Front Face */}
        <div
          className="glass-card flex h-full flex-col justify-between rounded-2xl p-6"
          style={{ backfaceVisibility: "hidden" }}
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-brand text-[#F5F7FF] shadow-lg shrink-0">
                <ServiceIcon name={service.iconName} className="h-6 w-6" />
              </div>
              <button
                type="button"
                onClick={() => setFlipped(true)}
                aria-label={`Flip card to see ${service.title} deliverables`}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-white/15 bg-[#030712]/60 px-3.5 text-xs font-semibold text-[#C3C9E0] hover:border-cyan-400 hover:text-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 transition-colors cursor-pointer"
              >
                <RotateCw className="h-3.5 w-3.5" /> Deliverables
              </button>
            </div>

            <h3 className="mt-5 text-xl font-bold text-[#F5F7FF]">
              {service.title}
            </h3>
            <p className="mt-2.5 text-base leading-relaxed text-[#C3C9E0]">
              {service.shortDesc}
            </p>

            {service.techBrands && service.techBrands.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {service.techBrands.map((b) => (
                  <span
                    key={b}
                    className="inline-flex items-center rounded-lg border border-white/12 bg-[#030712]/60 p-1.5"
                    title={b}
                  >
                    <TechLogo brand={b} className="h-4 w-4" />
                  </span>
                ))}
              </div>
            )}
          </div>

          <Link
            href={`/services/${service.slug}`}
            className="mt-5 inline-flex min-h-[44px] items-center gap-1.5 text-base font-semibold text-cyan-300 hover:text-cyan-200 hover:underline"
          >
            Explore Details <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Back Face */}
        <div
          className="glass-card absolute inset-0 flex h-full flex-col justify-between rounded-2xl p-6 overflow-y-auto"
          style={{
            backfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
          }}
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                Key Deliverables
              </span>
              <button
                type="button"
                onClick={() => setFlipped(false)}
                aria-label="Flip back"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-white/15 bg-[#030712]/60 px-3.5 text-xs font-semibold text-[#C3C9E0] hover:border-cyan-400 hover:text-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 transition-colors cursor-pointer"
              >
                <RotateCw className="h-3.5 w-3.5" /> Back
              </button>
            </div>
            <ul className="mt-3 space-y-2.5">
              {service.deliverables.map((d) => (
                <li
                  key={d}
                  className="flex items-start gap-2 text-sm leading-relaxed text-[#C3C9E0]"
                >
                  <CheckCircle2 className="h-4 w-4 mt-0.5 text-cyan-400 shrink-0" />
                  <span>{d}</span>
                </li>
              ))}
            </ul>
          </div>

          <Link
            href={`/contact?service=${encodeURIComponent(service.title)}`}
            className="mt-4 inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-gradient-brand px-4 py-2.5 text-sm font-semibold text-[#F5F7FF]"
          >
            Request Quote <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
