import React from "react";
import type { Metadata } from "next";
import { GlassCard } from "@/components/ui/GlassCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How NexNikk collects, uses, and protects your information.",
};

export default function PrivacyPage() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-16 sm:py-20 sm:px-6 lg:px-8">
      <SectionHeading
        badge="Legal"
        title="Privacy"
        highlight="Policy"
        description="Last updated: December 2026"
        align="left"
      />
      <GlassCard className="mt-10 space-y-6 p-6 sm:p-8 text-base leading-relaxed text-[#C3C9E0]" hoverEffect={false}>
        <div>
          <h2 className="text-lg font-semibold text-[#F5F7FF]">
            1. Information We Collect
          </h2>
          <p className="mt-2">
            When you submit an enquiry, use our AI assistant, or log into the NexNikk Client Portal,
            we collect only the information you provide—such as your name, email address, project
            details, and uploaded project files.
          </p>
        </div>
        <div>
          <h2 className="text-lg font-semibold text-[#F5F7FF]">
            2. How We Use Your Data
          </h2>
          <p className="mt-2">
            We use your information strictly to respond to enquiries, deliver contracted services,
            provide client portal access, and improve website reliability via privacy-respecting
            analytics. We never sell your personal data.
          </p>
        </div>
        <div>
          <h2 className="text-lg font-semibold text-[#F5F7FF]">
            3. Security &amp; Access Control
          </h2>
          <p className="mt-2">
            Client portal data and files are protected by Firebase Authentication, App Check, and
            role-based security rules so clients can access only their own projects.
          </p>
        </div>
        <div>
          <h2 className="text-lg font-semibold text-[#F5F7FF]">
            4. Contact Us
          </h2>
          <p className="mt-2">
            For any privacy questions or data deletion requests, email{" "}
            <a href={`mailto:${siteConfig.contact.email}`} className="text-cyan-300 hover:text-cyan-200 underline">
              {siteConfig.contact.email}
            </a>
            .
          </p>
        </div>
      </GlassCard>
    </section>
  );
}
