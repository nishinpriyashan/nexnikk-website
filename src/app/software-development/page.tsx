import React from "react";
import type { Metadata } from "next";
import { SoftwareDevelopmentSection } from "@/components/sections/SoftwareDevelopmentSection";
import { Button } from "@/components/ui/Button";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Software & App Development",
  description:
    "Flutter cross-platform apps, Kotlin native Android apps, web applications, custom business software, and AI-powered software built by NexNikk.",
};

export default function SoftwareDevelopmentPage() {
  return (
    <div className="space-y-16 py-16 sm:py-20">
      <SoftwareDevelopmentSection />
      <div className="mx-auto max-w-3xl px-4 text-center">
        <Button href="/contact?service=Custom%20Business%20Software" variant="primary" size="lg">
          Discuss Your Software Project <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
