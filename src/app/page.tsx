import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Cpu,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { InfinityHeroWrapper } from "@/components/three/InfinityHeroWrapper";
import { TechOrbitWrapper } from "@/components/three/TechOrbitWrapper";
import { SoftwareDevelopmentSection } from "@/components/sections/SoftwareDevelopmentSection";
import { ApprovedReviewsSection } from "@/components/sections/ApprovedReviewsSection";
import { ServiceTiltCard } from "@/components/motion/ServiceTiltCard";
import { GSAPScrollRig } from "@/components/motion/GSAPScrollRig";
import { servicesData } from "@/data/services";
import { projectsData } from "@/data/projects";
import { siteConfig } from "@/config/site";

const whyUsItems = [
  {
    icon: Zap,
    title: "Built for Speed & Scale",
    desc: "Clean TypeScript, Next.js, Flutter, and cloud-native architecture engineered for high performance.",
  },
  {
    icon: Cpu,
    title: "AI-First Engineering",
    desc: "From LLM chatbots to automated workflows, we embed practical intelligence where it saves real time.",
  },
  {
    icon: Sparkles,
    title: "3D & Brand Craft",
    desc: "Distinctive visual identities, UI/UX systems, and interactive 3D web experiences that feel memorable.",
  },
  {
    icon: ShieldCheck,
    title: "Security by Default",
    desc: "Server-side AI keys, role-based Firestore & Storage rules, App Check, and strict input validation.",
  },
];

const processSteps = [
  {
    step: "01",
    title: "Discover & Strategize",
    desc: "We clarify your goals, audience, and scope—turning ideas into a concrete roadmap.",
  },
  {
    step: "02",
    title: "Design & Prototype",
    desc: "Brand visuals, glassmorphic UI/UX, and interactive 3D concepts crafted for clarity.",
  },
  {
    step: "03",
    title: "Engineer & Automate",
    desc: "Full-stack web, Flutter/Kotlin mobile, or AI development with transparent milestone tracking.",
  },
  {
    step: "04",
    title: "Launch & Support",
    desc: "Thorough QA, SEO setup, cloud deployment, and ongoing IT & growth support.",
  },
];

export default function HomePage() {
  const featuredServices = servicesData.filter((s) => !s.isSoftwarePillar).slice(0, 6);
  const featuredProjects = projectsData.filter((p) => p.featured);

  return (
    <GSAPScrollRig>
      <div className="space-y-20 sm:space-y-28 pb-20 sm:pb-24">
        {/* HERO */}
        <section className="relative overflow-hidden pt-10 pb-8 sm:pt-20 sm:pb-16">
          <div className="mx-auto grid max-w-7xl items-center gap-8 sm:gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
            <div className="space-y-5 sm:space-y-6">
              <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-cyan-300">
                <Sparkles className="h-3.5 w-3.5 shrink-0" />
                {siteConfig.tagline}
              </span>

              <h1 className="text-3xl font-extrabold tracking-tight text-[#F5F7FF] sm:text-5xl lg:text-6xl leading-[1.12]">
                Creative Tech, <span className="text-gradient">Intelligent</span> Systems,{" "}
                <span className="text-gradient">Infinite</span> Possibilities.
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-[#C3C9E0] sm:text-lg">
                {siteConfig.description} From Flutter &amp; Kotlin mobile apps and custom web software
                to AI chatbots and brand identity—we help you launch with confidence.
              </p>

              <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3.5 pt-1">
                <Button href="/contact" variant="primary" size="lg">
                  Start Your Project <ArrowRight className="h-4 w-4" />
                </Button>
                <Button href="/services" variant="secondary" size="lg">
                  Explore All {servicesData.length} Services
                </Button>
              </div>
            </div>

            {/* Interactive 3D NexNikk Universe */}
            <div className="relative w-full">
              <InfinityHeroWrapper />
            </div>
          </div>
        </section>

        {/* SOFTWARE & APP DEVELOPMENT SPOTLIGHT */}
        <SoftwareDevelopmentSection />

        {/* CREATIVE, AI & GROWTH SERVICES */}
        <section data-gsap-section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            badge="Full-Spectrum Studio"
            title="Design, AI Automation &"
            highlight="Digital Growth"
            description={`Explore ${servicesData.length} specialized services across software, AI, design, video, marketing, and IT support. Tap Deliverables to flip any card.`}
          />

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredServices.map((service) => (
              <ServiceTiltCard key={service.slug} service={service} />
            ))}
          </div>

          <div className="mt-10 text-center">
            <Button href="/services" variant="outline" size="md">
              View All {servicesData.length} Services <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </section>

        {/* TECH ORBIT */}
        <section data-gsap-section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <SectionHeading
                align="left"
                badge="Technology Stack"
                title="Modern Tools,"
                highlight="Infinite Scale"
                description="We build with battle-tested web, mobile (Flutter & Kotlin), 3D, cloud, and AI technologies—engineered for speed, accessibility, and maintainability."
              />
              <div className="mt-6 flex flex-col sm:flex-row flex-wrap gap-3">
                <Button href="/contact" variant="primary" size="md">
                  Discuss Your Stack
                </Button>
                <Button href="/portfolio" variant="secondary" size="md">
                  See Case Studies
                </Button>
              </div>
            </div>
            <TechOrbitWrapper />
          </div>
        </section>

        {/* WHY US */}
        <section data-gsap-section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            badge="Why NexNikk"
            title="Built Different,"
            highlight="Engineered to Last"
            description="We combine creative design sensibility with production-grade software and AI security."
          />
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {whyUsItems.map((item) => (
              <GlassCard key={item.title} className="h-full">
                <item.icon className="h-7 w-7 text-cyan-400" />
                <h3 className="mt-4 text-lg font-bold text-[#F5F7FF]">
                  {item.title}
                </h3>
                <p className="mt-2 text-base leading-relaxed text-[#C3C9E0]">
                  {item.desc}
                </p>
              </GlassCard>
            ))}
          </div>
        </section>

        {/* PROCESS */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            badge="How We Work"
            title="A Clear 4-Step"
            highlight="Launch Process"
            description="No guesswork—track every milestone in real time from our Client Portal."
          />
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {processSteps.map((step) => (
              <GlassCard key={step.step} className="relative h-full">
                <span className="text-3xl font-black text-gradient opacity-90">
                  {step.step}
                </span>
                <h3 className="mt-3 text-lg font-bold text-[#F5F7FF]">
                  {step.title}
                </h3>
                <p className="mt-2 text-base leading-relaxed text-[#C3C9E0]">
                  {step.desc}
                </p>
              </GlassCard>
            ))}
          </div>
        </section>

        {/* FEATURED PROJECTS */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            badge="Selected Work"
            title="Featured"
            highlight="Case Studies"
            description="Concept blueprints and studio showcases demonstrating our engineering and design standards."
          />
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {featuredProjects.map((project) => (
              <Link key={project.slug} href={`/portfolio/${project.slug}`} className="group">
                <GlassCard className="h-full flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-blue-500/20 px-3 py-1 text-xs font-semibold text-cyan-300">
                        {project.category}
                      </span>
                      {project.isPlaceholder && (
                        <span className="text-xs font-medium uppercase tracking-wider text-[#9AA3C2]">
                          Concept
                        </span>
                      )}
                    </div>
                    <h3 className="mt-4 text-xl font-bold text-[#F5F7FF] group-hover:text-cyan-300 transition-colors">
                      {project.title}
                    </h3>
                    <p className="mt-2 text-base leading-relaxed text-[#C3C9E0]">
                      {project.summary}
                    </p>
                  </div>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {project.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-md border border-white/12 bg-[#030712]/60 px-2.5 py-0.5 text-xs text-[#C3C9E0]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </GlassCard>
              </Link>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Button href="/portfolio" variant="outline">
              Explore Portfolio <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </section>

        {/* VERIFIED CLIENT REVIEWS (Hidden automatically if zero approved reviews) */}
        <ApprovedReviewsSection />

        {/* CTA */}
        <section data-gsap-section className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <GlassCard className="relative overflow-hidden p-7 text-center sm:p-14" hoverEffect={false}>
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-blue-600/12 via-violet-600/12 to-cyan-500/12" />
            <div className="relative space-y-5">
              <h2 className="text-2xl font-bold tracking-tight text-[#F5F7FF] sm:text-4xl">
                Ready to Build Something <span className="text-gradient">Extraordinary</span>?
              </h2>
              <p className="mx-auto max-w-2xl text-base text-[#C3C9E0]">
                Tell us about your website, Flutter or Kotlin app, custom software, AI assistant, or
                brand identity project and receive a tailored plan.
              </p>
              <div className="flex flex-col sm:flex-row flex-wrap justify-center gap-3.5 pt-2">
                <Button href="/contact" variant="primary" size="lg">
                  Request a Quote <ArrowRight className="h-4 w-4" />
                </Button>
                <Button href={`mailto:${siteConfig.contact.email}`} variant="secondary" size="lg">
                  Email {siteConfig.contact.email}
                </Button>
              </div>
            </div>
          </GlassCard>
        </section>
      </div>
    </GSAPScrollRig>
  );
}
