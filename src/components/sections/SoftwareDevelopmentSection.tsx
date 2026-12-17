import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button } from "@/components/ui/Button";
import { ServiceIcon } from "@/components/ui/ServiceIcon";
import { TechLogo, type TechBrandKey } from "@/components/ui/TechLogo";
import { softwarePillars } from "@/data/services";

const techStackBadges: Array<{ brand: TechBrandKey; label: string }> = [
  { brand: "flutter", label: "Flutter" },
  { brand: "kotlin", label: "Kotlin" },
  { brand: "android", label: "Android" },
  { brand: "nextjs", label: "Next.js" },
  { brand: "react", label: "React" },
  { brand: "typescript", label: "TypeScript" },
  { brand: "tailwind", label: "Tailwind CSS" },
  { brand: "firebase", label: "Firebase" },
  { brand: "nodejs", label: "Node.js" },
  { brand: "python", label: "Python" },
  { brand: "gemini", label: "Gemini AI" },
  { brand: "threejs", label: "Three.js" },
  { brand: "gsap", label: "GSAP" },
  { brand: "framer", label: "Framer Motion" },
];

const devProcess = [
  { num: "01", title: "Architecture & Spec", detail: "Clear scope, data model, and UX flows" },
  { num: "02", title: "UI/UX & Prototyping", detail: "Mobile-first screens and design system" },
  { num: "03", title: "Agile Engineering", detail: "Clean code, Firebase rules & AI APIs" },
  { num: "04", title: "QA & Store/Cloud Launch", detail: "Testing, Lighthouse 90+ & ongoing care" },
];

export function SoftwareDevelopmentSection() {
  return (
    <section
      data-gsap-section
      className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
      aria-labelledby="software-dev-heading"
    >
      <SectionHeading
        badge="Software & App Development"
        title="Apps & Custom Software"
        highlight="Engineered to Perform"
        description="From cross-platform Flutter and native Kotlin Android apps to scalable web applications, bespoke business tools, and AI-powered software."
      />

      {/* 5 Core Software & App Pillars */}
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {softwarePillars.map((pillar) => (
          <Link
            key={pillar.slug}
            href={`/services/${pillar.slug}`}
            className="group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 rounded-2xl"
          >
            <GlassCard className="h-full flex flex-col justify-between p-6">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-brand text-[#F5F7FF] shadow-lg">
                    <ServiceIcon name={pillar.iconName} className="h-6 w-6" />
                  </div>
                  {pillar.techBrands && (
                    <div className="flex items-center gap-2 rounded-full border border-white/12 bg-[#030712]/75 px-3 py-1.5">
                      {pillar.techBrands.map((b) => (
                        <TechLogo key={b} brand={b} className="h-4 w-4" />
                      ))}
                    </div>
                  )}
                </div>

                <h3 className="mt-5 text-xl font-bold text-[#F5F7FF] group-hover:text-cyan-300 transition-colors">
                  {pillar.title}
                </h3>
                <p className="mt-2.5 text-base leading-relaxed text-[#C3C9E0]">
                  {pillar.shortDesc}
                </p>

                <ul className="mt-4 space-y-2">
                  {pillar.deliverables.slice(0, 2).map((d) => (
                    <li
                      key={d}
                      className="flex items-start gap-2 text-sm text-[#C3C9E0]"
                    >
                      <CheckCircle2 className="h-4 w-4 mt-0.5 text-cyan-400 shrink-0" />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 inline-flex min-h-[44px] items-center gap-1.5 text-base font-semibold text-cyan-300 group-hover:text-cyan-200">
                View Architecture &amp; Details{" "}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </div>
            </GlassCard>
          </Link>
        ))}

        {/* Summary CTA card */}
        <GlassCard
          className="h-full flex flex-col justify-between p-6 bg-gradient-to-br from-blue-600/12 via-violet-600/12 to-cyan-500/12"
          hoverEffect={false}
        >
          <div>
            <span className="inline-flex rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-cyan-300">
              End-to-End Delivery
            </span>
            <h3 className="mt-4 text-xl font-bold text-[#F5F7FF]">
              How We Build Software
            </h3>
            <div className="mt-4 space-y-3">
              {devProcess.map((step) => (
                <div key={step.num} className="flex items-start gap-3">
                  <span className="text-sm font-bold text-cyan-400">
                    {step.num}
                  </span>
                  <div className="text-sm">
                    <p className="font-semibold text-[#F5F7FF]">{step.title}</p>
                    <p className="text-[#C3C9E0]">{step.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6">
            <Button href="/software-development" variant="primary" size="md" className="w-full">
              Explore Software Hub <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </GlassCard>
      </div>

      {/* Official Technology Logos Strip */}
      <GlassCard className="mt-8 p-6" hoverEffect={false}>
        <p className="text-center text-xs font-semibold uppercase tracking-widest text-[#9AA3C2]">
          Technologies We Engineer With
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          {techStackBadges.map((item) => (
            <div
              key={item.brand}
              className="inline-flex min-h-[44px] items-center gap-2.5 rounded-xl border border-white/12 bg-[#030712]/75 px-3.5 py-2 text-sm font-medium text-[#F5F7FF]"
            >
              <TechLogo brand={item.brand} className="h-4 w-4" />
              <span>{item.label}</span>
            </div>
          ))}
        </div>
      </GlassCard>
    </section>
  );
}
