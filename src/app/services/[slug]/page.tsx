import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import { ServiceIcon } from "@/components/ui/ServiceIcon";
import { TechLogo } from "@/components/ui/TechLogo";
import { getServiceBySlug, servicesData } from "@/data/services";

export function generateStaticParams() {
  return servicesData.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = getServiceBySlug(slug);
  if (!service) return { title: "Service Not Found" };
  return {
    title: service.title,
    description: service.shortDesc,
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = getServiceBySlug(slug);
  if (!service) notFound();

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:py-16 sm:px-6 lg:px-8">
      <Link
        href="/services"
        className="inline-flex min-h-[44px] items-center gap-2 text-base font-medium text-[#C3C9E0] hover:text-cyan-300 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" /> All Services ({servicesData.length})
      </Link>

      <GlassCard className="mt-6 p-6 sm:p-12 space-y-8" hoverEffect={false}>
        <div className="flex flex-wrap items-center gap-4">
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-brand text-[#F5F7FF] shadow-lg shrink-0">
            <ServiceIcon name={service.iconName} className="h-7 w-7" />
          </div>
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-cyan-300">
              {service.category}
            </span>
            <h1 className="text-3xl font-extrabold text-[#F5F7FF] sm:text-4xl">
              {service.title}
            </h1>
          </div>
        </div>

        <p className="text-base leading-relaxed text-[#C3C9E0] sm:text-lg">
          {service.fullDesc}
        </p>

        {service.techBrands && service.techBrands.length > 0 && (
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[#9AA3C2]">
              Core Technologies
            </h2>
            <div className="mt-3 flex flex-wrap gap-2.5">
              {service.techBrands.map((b) => (
                <span
                  key={b}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/12 bg-[#030712]/75 px-3.5 py-2 text-sm font-semibold capitalize text-[#F5F7FF]"
                >
                  <TechLogo brand={b} className="h-4 w-4" />
                  {b === "nextjs" ? "Next.js" : b === "threejs" ? "Three.js" : b}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="grid gap-8 md:grid-cols-2">
          <div>
            <h2 className="text-xl font-bold text-[#F5F7FF]">
              What&apos;s Included
            </h2>
            <ul className="mt-4 space-y-3">
              {service.deliverables.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-base text-[#C3C9E0]"
                >
                  <CheckCircle2 className="h-5 w-5 mt-0.5 text-cyan-400 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-white/12 bg-[#030712]/60 p-6 flex flex-col justify-between gap-6">
            <div>
              <h2 className="text-xl font-bold text-[#F5F7FF]">
                Ideal For
              </h2>
              <p className="mt-2 text-base leading-relaxed text-[#C3C9E0]">
                {service.idealFor}
              </p>
            </div>
            <Button
              href={`/contact?service=${encodeURIComponent(service.title)}`}
              variant="primary"
              size="lg"
              className="w-full"
            >
              Request a Quote <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </GlassCard>
    </div>
  );
}
