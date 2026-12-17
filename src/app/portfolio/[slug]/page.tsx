import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import { getProjectBySlug, projectsData } from "@/data/projects";

export function generateStaticParams() {
  return projectsData.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return { title: "Project Not Found" };
  return {
    title: project.title,
    description: project.summary,
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:py-16 sm:px-6 lg:px-8">
      <Link
        href="/portfolio"
        className="inline-flex min-h-[44px] items-center gap-2 text-base font-medium text-[#C3C9E0] hover:text-cyan-300 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Portfolio
      </Link>

      <GlassCard className="mt-6 p-6 sm:p-12 space-y-8" hoverEffect={false}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="rounded-full bg-blue-500/20 px-3.5 py-1 text-xs font-semibold text-cyan-300">
            {project.category}
          </span>
          {project.isPlaceholder && (
            <span className="text-xs font-semibold uppercase tracking-wider text-[#9AA3C2]">
              Placeholder Case Study
            </span>
          )}
        </div>

        <h1 className="text-3xl font-extrabold text-[#F5F7FF] sm:text-4xl">
          {project.title}
        </h1>
        <p className="text-base leading-relaxed text-[#C3C9E0]">
          {project.summary}
        </p>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-white/12 bg-[#030712]/60 p-6">
            <h2 className="text-lg font-bold text-[#F5F7FF]">The Challenge</h2>
            <p className="mt-2 text-base leading-relaxed text-[#C3C9E0]">
              {project.challenge}
            </p>
          </div>
          <div className="rounded-2xl border border-white/12 bg-[#030712]/60 p-6">
            <h2 className="text-lg font-bold text-[#F5F7FF]">The Solution</h2>
            <p className="mt-2 text-base leading-relaxed text-[#C3C9E0]">
              {project.solution}
            </p>
          </div>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[#9AA3C2]">
            Technology Stack
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {project.techStack.map((tech) => (
              <span
                key={tech}
                className="rounded-lg border border-white/12 bg-[#030712]/70 px-3 py-1 text-sm font-medium text-[#F5F7FF]"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>

        <div className="pt-4">
          <Button href="/contact" variant="primary">
            Build Something Similar <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </GlassCard>
    </div>
  );
}
