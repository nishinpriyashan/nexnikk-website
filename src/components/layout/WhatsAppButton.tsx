"use client";

import React, { useState } from "react";
import Link from "next/link";
import { MessageCircle, X, Mail } from "lucide-react";
import { siteConfig } from "@/config/site";

/**
 * Compact floating WhatsApp button (44x44px minimum tap target).
 */
export function WhatsAppButton() {
  const [showNotice, setShowNotice] = useState(false);

  if (siteConfig.contact.isWhatsAppReady) {
    return (
      <a
        href={`https://wa.me/${siteConfig.contact.whatsappNumber}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="fixed bottom-4 left-4 sm:bottom-6 sm:left-6 z-40 inline-flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-emerald-500 text-white shadow-[0_6px_20px_rgba(16,185,129,0.42)] hover:bg-emerald-400 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 transition-all"
      >
        <MessageCircle className="h-5 w-5" />
      </a>
    );
  }

  return (
    <div className="fixed bottom-4 left-4 sm:bottom-6 sm:left-6 z-40">
      {showNotice && (
        <div className="mb-3 w-[calc(100vw-2rem)] max-w-[300px] rounded-2xl bg-[#0B1226] border border-white/15 p-4 text-sm shadow-2xl">
          <div className="flex items-center justify-between gap-2">
            <p className="font-semibold text-[#F5F7FF]">
              WhatsApp Launching Soon
            </p>
            <button
              type="button"
              onClick={() => setShowNotice(false)}
              aria-label="Close WhatsApp notice"
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-[#C3C9E0] hover:text-[#F5F7FF] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-1 text-sm leading-relaxed text-[#C3C9E0]">
            Our WhatsApp line is being activated. Reach us anytime at{" "}
            <a
              href={`mailto:${siteConfig.contact.email}`}
              className="font-semibold text-cyan-300 underline break-all"
            >
              {siteConfig.contact.email}
            </a>
            .
          </p>
          <div className="mt-3">
            <Link
              href="/contact"
              onClick={() => setShowNotice(false)}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-brand px-4 py-2 text-sm font-semibold text-[#F5F7FF]"
            >
              <Mail className="h-4 w-4" /> Send Enquiry
            </Link>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setShowNotice((prev) => !prev)}
        aria-label="WhatsApp contact info"
        aria-expanded={showNotice}
        className="inline-flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-emerald-500 text-white shadow-[0_6px_20px_rgba(16,185,129,0.38)] hover:bg-emerald-400 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 transition-all cursor-pointer"
      >
        <MessageCircle className="h-5 w-5" />
      </button>
    </div>
  );
}
