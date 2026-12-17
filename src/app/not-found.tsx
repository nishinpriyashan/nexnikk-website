import React from "react";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import { NexNikkLogo } from "@/components/ui/NexNikkLogo";

export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[70vh] max-w-3xl items-center justify-center px-4 py-20">
      <GlassCard className="w-full text-center p-8 sm:p-14" hoverEffect={false}>
        <div className="flex justify-center">
          <NexNikkLogo size="md" showText={false} />
        </div>
        <p className="mt-6 text-sm font-semibold uppercase tracking-widest text-cyan-300">
          Error 404
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#F5F7FF] sm:text-5xl">
          Signal Lost in <span className="text-gradient">Infinity</span>
        </h1>
        <p className="mt-4 text-base text-[#C3C9E0]">
          The page you are looking for doesn&apos;t exist or has been moved.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Button href="/" variant="primary">
            Back to Home
          </Button>
          <Button href="/contact" variant="secondary">
            Contact NexNikk
          </Button>
        </div>
      </GlassCard>
    </section>
  );
}
