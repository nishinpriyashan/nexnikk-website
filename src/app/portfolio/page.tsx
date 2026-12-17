"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { projectsData } from "@/data/projects";
import { cn } from "@/lib/utils";

const categories = ["All", "Web & Software", "AI & Automation", "Brand & UI/UX", "Mobile"] as const;

export default function PortfolioPage() {
  const [selected, setSelected] = useState<string>("All");

  const filtered =
    selected === "All"
      ? projectsData
      : projectsData.filter((p) => p.category === selected);

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:py-20 sm:px-6 lg:px-8">
      <SectionHeading
        badge="Portfolio"
        title="Case Studies &"
        highlight="Studio Blueprints"
        description="Filter our work across web, software, AI automation, brand design, and mobile. Concept placeholders are clearly labeled."
      />

      <div className="mt-10 flex flex-wrap justify-center gap-2.5">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelected(cat)}
            className={cn(
              "min-h-[44px] rounded-full px-4 py-2 text-sm font-semibold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300",
              selected === cat
                ? "bg-gradient-brand text-[#F5F7FF] shadow-md"
                : "bg-[#0B1226] border border-white/15 text-[#C3C9E0] hover:border-cyan-400/50 hover:text-[#F5F7FF]"
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {filtered.map((project) => (
          <Link key={project.slug} href={`/portfolio/${project.slug}`} className="group">
            <GlassCard className="h-full flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-blue-500/20 px-3 py-1 text-xs font-semibold text-cyan-300">
                    {project.category}
                  </span>
                  {project.isPlaceholder && (
                    <span className="text-xs font-medium uppercase tracking-wider text-[#9AA3C2]">
                      Placeholder Case Study
                    </span>
                  )}
                </div>
                <h2 className="mt-4 text-2xl font-bold text-[#F5F7FF] group-hover:text-cyan-300 transition-colors">
                  {project.title}
                </h2>
                <p className="mt-2.5 text-base leading-relaxed text-[#C3C9E0]">
                  {project.summary}
                </p>
              </div>
              <div className="mt-6 flex items-center justify-between gap-4">
                <div className="flex flex-wrap gap-2">
                  {project.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-white/12 bg-[#030712]/60 px-2.5 py-0.5 text-xs text-[#C3C9E0]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
                <ArrowRight className="h-4 w-4 text-cyan-400 shrink-0 transition-transform group-hover:translate-x-1" />
              </div>
            </GlassCard>
          </Link>
        ))}
      </div>
    </div>
  );
}
