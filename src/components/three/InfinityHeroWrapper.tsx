"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowRight, Bot, Cloud, Globe, Palette, X } from "lucide-react";
import { NexNikkLogo } from "@/components/ui/NexNikkLogo";
import { TechLogo } from "@/components/ui/TechLogo";
import { useDeviceMotionPrefs } from "@/components/three/useDeviceMotionPrefs";
import type { OrbitTileDef, OrbitTileProjection } from "@/components/three/InfinityHeroCanvas";

interface TileMeta extends OrbitTileDef {
  summary: string;
  href: string;
  icon: "flutter" | "kotlin" | "web" | "ai" | "design" | "cloud";
}

const ALL_TILES: TileMeta[] = [
  {
    id: "flutter",
    label: "Flutter",
    ring: "A",
    baseAngle: 0,
    icon: "flutter",
    summary: "Cross-platform iOS & Android apps from a single codebase.",
    href: "/services/flutter-app-development",
  },
  {
    id: "kotlin",
    label: "Kotlin",
    ring: "B",
    baseAngle: Math.PI / 3,
    icon: "kotlin",
    summary: "High-speed native Android apps with Jetpack Compose.",
    href: "/services/kotlin-android-apps",
  },
  {
    id: "web",
    label: "Web",
    ring: "A",
    baseAngle: (2 * Math.PI) / 3,
    icon: "web",
    summary: "Next.js web apps, portals & interactive 3D experiences.",
    href: "/services/web-applications",
  },
  {
    id: "ai",
    label: "AI",
    ring: "B",
    baseAngle: Math.PI,
    icon: "ai",
    summary: "LLM assistants, RAG search & smart workflow automation.",
    href: "/services/ai-powered-software",
  },
  {
    id: "design",
    label: "Design",
    ring: "A",
    baseAngle: (4 * Math.PI) / 3,
    icon: "design",
    summary: "UI/UX systems, logos, brand identity & video editing.",
    href: "/services/ui-ux-design",
  },
  {
    id: "cloud",
    label: "Cloud",
    ring: "B",
    baseAngle: (5 * Math.PI) / 3,
    icon: "cloud",
    summary: "Firebase auth, cloud functions & custom business software.",
    href: "/services/custom-business-software",
  },
];

const MOBILE_TILES: TileMeta[] = [
  { ...ALL_TILES[0], ring: "A", baseAngle: 0.2 },
  { ...ALL_TILES[1], ring: "B", baseAngle: 0.2 + Math.PI / 2 },
  { ...ALL_TILES[2], ring: "A", baseAngle: 0.2 + Math.PI },
  { ...ALL_TILES[3], ring: "B", baseAngle: 0.2 + (3 * Math.PI) / 2 },
];

const InfinityHeroCanvas = dynamic(
  () => import("@/components/three/InfinityHeroCanvas"),
  {
    ssr: false,
    // Seamless deep-navy loader so there is no white-logo flash during hydration
    loading: () => (
      <div className="h-full w-full bg-[#030712]" aria-hidden="true" />
    ),
  }
);

function TileIcon({ icon }: { icon: TileMeta["icon"] }) {
  switch (icon) {
    case "flutter":
      return <TechLogo brand="flutter" className="h-4 w-4 shrink-0" />;
    case "kotlin":
      return <TechLogo brand="kotlin" className="h-4 w-4 shrink-0" />;
    case "web":
      return <Globe className="h-4 w-4 text-cyan-300 shrink-0" />;
    case "ai":
      return <Bot className="h-4 w-4 text-violet-300 shrink-0" />;
    case "design":
      return <Palette className="h-4 w-4 text-sky-300 shrink-0" />;
    case "cloud":
      return <Cloud className="h-4 w-4 text-cyan-300 shrink-0" />;
  }
}

/**
 * "NexNikk Universe" 3D Hero Panel:
 * - Always a deep-navy (#030712) window in both light and dark modes
 * - Pauses rendering automatically when off-screen or tab is hidden/minimized
 * - Supports mouse & touch without blocking vertical page scroll
 */
export function InfinityHeroWrapper() {
  const { ready, hasWebGL, isMobile, prefersReducedMotion } = useDeviceMotionPrefs();
  const containerRef = useRef<HTMLDivElement>(null);
  const touchRef = useRef({ x: 0, y: 0, active: false });
  const tileRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const pausedRef = useRef(false);

  const [isInView, setIsInView] = useState(true);
  const [isTabVisible, setIsTabVisible] = useState(true);
  const [activeTileId, setActiveTileId] = useState<string | null>(null);

  const tiles = useMemo(() => (isMobile ? MOBILE_TILES : ALL_TILES), [isMobile]);
  const activeTile = tiles.find((t) => t.id === activeTileId) || null;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onVis = () => setIsTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  useEffect(() => {
    pausedRef.current = activeTileId !== null;
  }, [activeTileId]);

  const show3D = ready && hasWebGL && !prefersReducedMotion;
  const showStaticFallback = ready && (!hasWebGL || prefersReducedMotion);
  const isActive = show3D && isInView && isTabVisible;

  const handleOrbitFrame = useCallback((positions: Record<string, OrbitTileProjection>) => {
    for (const [id, pos] of Object.entries(positions)) {
      const el = tileRefs.current[id];
      if (!el) continue;
      el.style.left = `${pos.x.toFixed(2)}%`;
      el.style.top = `${pos.y.toFixed(2)}%`;
      el.style.transform = `translate(-50%, -50%) scale(${pos.scale.toFixed(3)})`;
      el.style.zIndex = String(pos.zIndex);
    }
  }, []);

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((touch.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -(((touch.clientY - rect.top) / rect.height) * 2 - 1);
    touchRef.current = { x: nx, y: ny, active: true };
  };

  const handleTouchEnd = () => {
    touchRef.current.active = false;
  };

  return (
    <div
      ref={containerRef}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className="relative h-[300px] sm:h-[390px] lg:h-[450px] w-full overflow-hidden rounded-3xl border border-blue-500/25 bg-[#030712] shadow-[0_24px_64px_-16px_rgba(10,14,39,0.85)] touch-pan-y select-none"
    >
      {/* Ambient blue & violet window glows */}
      <div className="pointer-events-none absolute -top-24 -left-20 h-64 w-64 rounded-full bg-blue-600/25 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-20 h-64 w-64 rounded-full bg-violet-600/25 blur-3xl" />
      <div className="pointer-events-none absolute inset-0 rounded-3xl ring-1 ring-inset ring-white/10" />

      {show3D && (
        <>
          <InfinityHeroCanvas
            isMobile={isMobile}
            isActive={isActive}
            touchRef={touchRef}
            orbitTiles={tiles}
            onOrbitFrame={handleOrbitFrame}
            pausedRef={pausedRef}
            activeTileId={activeTileId}
          />

          {/* Orbiting Interactive Glass Tiles */}
          <div className="pointer-events-none absolute inset-0">
            {tiles.map((tile) => {
              const selected = activeTileId === tile.id;
              return (
                <button
                  key={tile.id}
                  ref={(el) => {
                    tileRefs.current[tile.id] = el;
                  }}
                  type="button"
                  onMouseEnter={() => setActiveTileId(tile.id)}
                  onMouseLeave={() => setActiveTileId((prev) => (prev === tile.id ? null : prev))}
                  onClick={() => setActiveTileId((prev) => (prev === tile.id ? null : tile.id))}
                  aria-label={`${tile.label}: ${tile.summary}`}
                  className={`pointer-events-auto absolute inline-flex min-h-[44px] min-w-[44px] items-center gap-2 rounded-xl border px-3 py-1.5 text-xs sm:text-sm font-semibold text-white backdrop-blur-md transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                    selected
                      ? "border-cyan-400 bg-slate-900/95 shadow-[0_0_24px_rgba(34,211,238,0.45)]"
                      : "border-white/20 bg-slate-900/65 hover:border-cyan-400/70"
                  }`}
                  style={{ left: "50%", top: "50%", transform: "translate(-50%, -50%)" }}
                >
                  <TileIcon icon={tile.icon} />
                  <span className="whitespace-nowrap">{tile.label}</span>
                </button>
              );
            })}
          </div>

          {/* Selected / Hovered Tile Service Quick-Preview Bar */}
          {activeTile ? (
            <div
              onMouseEnter={() => setActiveTileId(activeTile.id)}
              onMouseLeave={() => setActiveTileId(null)}
              className="absolute inset-x-3 bottom-3 z-40 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-cyan-400/40 bg-[#030712]/95 px-4 py-2.5 text-white shadow-xl backdrop-blur-xl"
            >
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <TileIcon icon={activeTile.icon} />
                <p className="text-xs sm:text-sm text-slate-200 truncate sm:whitespace-normal">
                  <span className="font-bold text-white">{activeTile.label}:</span>{" "}
                  {activeTile.summary}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <Link
                  href={activeTile.href}
                  className="inline-flex min-h-[44px] items-center gap-1 rounded-xl bg-gradient-brand px-3.5 py-2 text-xs font-semibold text-white hover:brightness-110"
                >
                  Explore <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => setActiveTileId(null)}
                  aria-label="Close service preview"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="pointer-events-none absolute inset-x-0 bottom-3 text-center">
              <span className="rounded-full border border-white/15 bg-slate-950/65 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.16em] text-cyan-300 backdrop-blur-md">
                {isMobile ? "Tap a tile to explore • Scroll free" : "Hover or tap a tile to explore"}
              </span>
            </div>
          )}
        </>
      )}

      {/* Static Fallback ONLY when WebGL is unsupported or reduced motion is enabled */}
      {showStaticFallback && (
        <div className="relative z-10 flex h-full flex-col items-center justify-center gap-5 px-4 text-center">
          <NexNikkLogo size="lg" showText={false} />
          <div className="space-y-1">
            <p className="text-xl font-bold text-white">NexNikk Universe</p>
            <p className="text-xs uppercase tracking-[0.18em] text-cyan-300">
              Flutter • Kotlin • Web • AI • Design • Cloud
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            {tiles.map((t) => (
              <Link
                key={t.id}
                href={t.href}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-white/15 bg-slate-900/70 px-3 py-1.5 text-xs font-semibold text-white hover:border-cyan-400"
              >
                <TileIcon icon={t.icon} />
                <span>{t.label}</span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
