import React from "react";
import type { Metadata } from "next";
import { Compass, Eye, HeartHandshake, Rocket } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about NexNikk — our story, mission, vision, and values in web, software, AI, and creative design.",
};

const values = [
  {
    icon: Rocket,
    title: "Innovate Continuously",
    desc: "We embrace modern architectures—Next.js, Flutter, Kotlin, 3D web, and AI—to give clients an unfair advantage.",
  },
  {
    icon: Compass,
    title: "Clarity Over Complexity",
    desc: "Technology should feel effortless. We explain options plainly and deliver clean, maintainable work.",
  },
  {
    icon: Eye,
    title: "Craft in Every Pixel",
    desc: "From typography and glassmorphism to backend security rules, details define the experience.",
  },
  {
    icon: HeartHandshake,
    title: "Long-Term Partnership",
    desc: "We support individuals, startups, and small businesses well beyond launch day.",
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-20 px-4 py-16 sm:py-20 sm:px-6 lg:px-8">
      <SectionHeading
        badge="About NexNikk"
        title="Innovate • Intelligence •"
        highlight="Infinity"
        description="NexNikk is a creative technology studio built to empower individuals, startups, and small businesses with modern web, software, AI, and design."
      />

      <div className="grid gap-8 md:grid-cols-2">
        <GlassCard hoverEffect={false} className="p-8 space-y-4">
          <h2 className="text-2xl font-bold text-[#F5F7FF]">Our Story</h2>
          <p className="text-base leading-relaxed text-[#C3C9E0]">
            Many small businesses and solo founders struggle to coordinate separate freelancers for
            branding, web development, AI automation, and IT support. NexNikk brings all of those
            disciplines under one roof—combining senior full-stack engineering, 3D web design, and
            applied AI into a single, cohesive studio.
          </p>
        </GlassCard>

        <div className="grid gap-6">
          <GlassCard hoverEffect={false} className="p-7">
            <h2 className="text-xl font-bold text-[#F5F7FF]">Our Mission</h2>
            <p className="mt-2 text-base leading-relaxed text-[#C3C9E0]">
              To make futuristic, reliable digital products, AI assistants, and standout brand
              identities accessible to ambitious individuals and growing businesses.
            </p>
          </GlassCard>
          <GlassCard hoverEffect={false} className="p-7">
            <h2 className="text-xl font-bold text-[#F5F7FF]">Our Vision</h2>
            <p className="mt-2 text-base leading-relaxed text-[#C3C9E0]">
              A world where every small business operates with the speed, polish, and intelligent
              automation of a top-tier technology company.
            </p>
          </GlassCard>
        </div>
      </div>

      <div>
        <SectionHeading badge="Core Values" title="What Guides" highlight="Our Work" />
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((v) => (
            <GlassCard key={v.title}>
              <v.icon className="h-7 w-7 text-cyan-400" />
              <h3 className="mt-4 text-lg font-bold text-[#F5F7FF]">{v.title}</h3>
              <p className="mt-2 text-base leading-relaxed text-[#C3C9E0]">
                {v.desc}
              </p>
            </GlassCard>
          ))}
        </div>
      </div>

      <div className="text-center">
        <Button href="/contact" variant="primary" size="lg">
          Work With NexNikk
        </Button>
      </div>
    </div>
  );
}
