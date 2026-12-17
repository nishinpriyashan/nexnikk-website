import React from "react";
import type { Metadata } from "next";
import { GlassCard } from "@/components/ui/GlassCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms and conditions for using NexNikk websites and services.",
};

export default function TermsPage() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-16 sm:py-20 sm:px-6 lg:px-8">
      <SectionHeading
        badge="Legal"
        title="Terms of"
        highlight="Service"
        description="Last updated: December 2026"
        align="left"
      />
      <GlassCard className="mt-10 space-y-6 p-6 sm:p-8 text-base leading-relaxed text-[#C3C9E0]" hoverEffect={false}>
        <div>
          <h2 className="text-lg font-semibold text-[#F5F7FF]">
            1. Services &amp; Proposals
          </h2>
          <p className="mt-2">
            All web, software, AI, and design engagements with {siteConfig.name} are governed by
            written project proposals or statements of work agreed upon before kickoff.
          </p>
        </div>
        <div>
          <h2 className="text-lg font-semibold text-[#F5F7FF]">
            2. Intellectual Property
          </h2>
          <p className="mt-2">
            Upon full payment, agreed deliverables are transferred to the client as specified in the
            project agreement. NexNikk retains rights to reusable open-source tooling and general
            engineering patterns.
          </p>
        </div>
        <div>
          <h2 className="text-lg font-semibold text-[#F5F7FF]">
            3. Acceptable Use
          </h2>
          <p className="mt-2">
            You agree not to misuse our contact forms, AI chat assistant, or client portal, or
            attempt unauthorized access to other users&apos; data.
          </p>
        </div>
        <div>
          <h2 className="text-lg font-semibold text-[#F5F7FF]">
            4. Questions
          </h2>
          <p className="mt-2">
            Reach out to{" "}
            <a href={`mailto:${siteConfig.contact.email}`} className="text-cyan-300 hover:text-cyan-200 underline">
              {siteConfig.contact.email}
            </a>{" "}
            for clarifications.
          </p>
        </div>
      </GlassCard>
    </section>
  );
}
