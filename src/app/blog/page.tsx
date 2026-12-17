import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Calendar, Clock } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { blogPostsData } from "@/data/blog";

export const metadata: Metadata = {
  title: "Blog",
  description: "Insights from NexNikk on AI automation, 3D web design, software engineering, and branding.",
};

export default function BlogPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:py-20 sm:px-6 lg:px-8">
      <SectionHeading
        badge="Insights"
        title="The NexNikk"
        highlight="Journal"
        description="Practical guides on web engineering, AI automation, 3D performance, and brand craft."
      />

      <div className="mt-14 grid gap-6 md:grid-cols-3">
        {blogPostsData.map((post) => (
          <Link key={post.slug} href={`/blog/${post.slug}`} className="group">
            <GlassCard className="h-full flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-4 text-xs text-[#9AA3C2]">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" /> {post.publishedAt}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" /> {post.readTime}
                  </span>
                </div>
                <h2 className="mt-4 text-xl font-bold text-[#F5F7FF] group-hover:text-cyan-300 transition-colors">
                  {post.title}
                </h2>
                <p className="mt-2.5 text-base leading-relaxed text-[#C3C9E0]">
                  {post.excerpt}
                </p>
              </div>
              <div className="mt-6 flex items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {post.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md bg-blue-500/20 px-2.5 py-0.5 text-xs font-medium text-cyan-300"
                    >
                      {tag}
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
