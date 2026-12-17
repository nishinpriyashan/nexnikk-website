import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Clock } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { blogPostsData, getBlogPostBySlug } from "@/data/blog";

export function generateStaticParams() {
  return blogPostsData.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) return { title: "Article Not Found" };
  return {
    title: post.title,
    description: post.excerpt,
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) notFound();

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:py-16 sm:px-6 lg:px-8">
      <Link
        href="/blog"
        className="inline-flex min-h-[44px] items-center gap-2 text-base font-medium text-[#C3C9E0] hover:text-cyan-300 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" /> All Articles
      </Link>

      <GlassCard className="mt-6 p-6 sm:p-12 space-y-6" hoverEffect={false}>
        <div className="flex flex-wrap items-center gap-4 text-xs text-[#9AA3C2]">
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" /> {post.publishedAt}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" /> {post.readTime}
          </span>
        </div>

        <h1 className="text-3xl font-extrabold text-[#F5F7FF] sm:text-4xl">
          {post.title}
        </h1>

        <div className="space-y-4 text-base leading-relaxed text-[#C3C9E0]">
          {post.content.map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
        </div>

        <div className="border-t border-white/12 pt-6 flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-[#9AA3C2]">
            Have a project in mind? Let&apos;s talk.
          </p>
          <Button href="/contact" variant="primary" size="sm">
            Start a Project
          </Button>
        </div>
      </GlassCard>
    </article>
  );
}
