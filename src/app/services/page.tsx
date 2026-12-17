"use client";

import React, { useState } from "react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ServiceTiltCard } from "@/components/motion/ServiceTiltCard";
import { servicesData } from "@/data/services";
import { cn } from "@/lib/utils";

const categoryFilters = [
  { key: "all", label: "All Services" },
  { key: "software", label: "Software & Apps" },
  { key: "engineering", label: "Web & Systems" },
  { key: "ai", label: "AI & Chatbots" },
  { key: "design", label: "Design & Video" },
  { key: "growth", label: "Marketing & IT" },
] as const;

export default function ServicesPage() {
  const [filter, setFilter] = useState<string>("all");

  const filtered =
    filter === "all"
      ? servicesData
      : servicesData.filter((s) => s.category === filter);

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:py-20 sm:px-6 lg:px-8">
      <SectionHeading
        badge="Our Capabilities"
        title={`${servicesData.length} Specialized`}
        highlight="Tech, AI & Design Services"
        description="Every service is tailored for individuals, startups, and small businesses—from Flutter & Kotlin mobile apps to AI automation and brand design."
      />

      <div className="mt-10 flex flex-wrap justify-center gap-2.5">
        {categoryFilters.map((c) => (
          <button
            key={c.key}
            type="button"
            onClick={() => setFilter(c.key)}
            className={cn(
              "min-h-[44px] rounded-full px-4 py-2 text-sm font-semibold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300",
              filter === c.key
                ? "bg-gradient-brand text-[#F5F7FF] shadow-md"
                : "bg-[#0B1226] border border-white/15 text-[#C3C9E0] hover:border-cyan-400/50 hover:text-[#F5F7FF]"
            )}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((service) => (
          <ServiceTiltCard key={service.slug} service={service} />
        ))}
      </div>
    </div>
  );
}
