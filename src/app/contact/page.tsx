"use client";

import React, { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Mail, MapPin, Phone, Send } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { servicesData } from "@/data/services";
import { siteConfig } from "@/config/site";

function ContactFormInner() {
  const searchParams = useSearchParams();
  const initialService = searchParams.get("service") || servicesData[0].title;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [serviceInterest, setServiceInterest] = useState(initialService);
  const [budgetRange, setBudgetRange] = useState("Starter / Under $1,000");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (honeypot.trim().length > 0) {
      setSubmitted(true);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          company,
          serviceInterest,
          budgetRange,
          message,
          honeypot,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.id) {
        throw new Error(data.error || "Unable to save enquiry. Please try again or email us directly.");
      }
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Submission failed. Please email us directly.");
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "mt-1.5 min-h-[44px] w-full rounded-xl border border-white/15 bg-[#030712] px-4 py-2.5 text-base text-[#F5F7FF] placeholder:text-[#8E98BC] focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/30";

  return (
    <div className="mt-12 grid gap-8 lg:grid-cols-5">
      {/* Info */}
      <div className="lg:col-span-2 space-y-6">
        <GlassCard hoverEffect={false} className="p-7 space-y-5">
          <h2 className="text-xl font-bold text-[#F5F7FF]">
            Direct Contact
          </h2>
          <div className="space-y-4 text-base text-[#C3C9E0]">
            <div className="flex items-start gap-3">
              <Mail className="h-5 w-5 text-cyan-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#F5F7FF]">Email</p>
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="text-cyan-300 hover:text-cyan-200 underline-offset-4 hover:underline break-all"
                >
                  {siteConfig.contact.email}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="h-5 w-5 text-violet-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#F5F7FF]">Phone &amp; WhatsApp</p>
                <p>
                  {siteConfig.contact.isPhoneReady
                    ? siteConfig.contact.phone
                    : "Launching within 4 days — please email or use this form."}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-blue-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#F5F7FF]">Location</p>
                <p>{siteConfig.contact.location}</p>
              </div>
            </div>
          </div>
        </GlassCard>
      </div>

      {/* Form */}
      <GlassCard hoverEffect={false} className="lg:col-span-3 p-6 sm:p-9">
        {submitted ? (
          <div className="py-10 text-center space-y-4">
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
            <h2 className="text-2xl font-bold text-[#F5F7FF]">
              Sent &amp; Saved!
            </h2>
            <p className="text-base text-[#C3C9E0]">
              Thank you, {name}. Your enquiry has been saved to our dashboard and queued for{" "}
              <span className="font-semibold text-cyan-300">{siteConfig.contact.email}</span>.
            </p>
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setSubmitted(false);
                setMessage("");
              }}
            >
              Send Another Enquiry
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Honeypot */}
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              className="hidden"
              aria-hidden="true"
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#C3C9E0]">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#C3C9E0]">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#C3C9E0]">
                  Phone / WhatsApp (Optional)
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 ..."
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#C3C9E0]">
                  Company / Brand (Optional)
                </label>
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Startup or business name"
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#C3C9E0]">
                  Service Needed *
                </label>
                <select
                  value={serviceInterest}
                  onChange={(e) => setServiceInterest(e.target.value)}
                  className={inputClass}
                >
                  {servicesData.map((s) => (
                    <option key={s.slug} value={s.title} className="bg-[#0B1226] text-[#F5F7FF]">
                      {s.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#C3C9E0]">
                  Estimated Budget
                </label>
                <select
                  value={budgetRange}
                  onChange={(e) => setBudgetRange(e.target.value)}
                  className={inputClass}
                >
                  <option className="bg-[#0B1226] text-[#F5F7FF]">Starter / Under $1,000</option>
                  <option className="bg-[#0B1226] text-[#F5F7FF]">Growth / $1,000 – $3,500</option>
                  <option className="bg-[#0B1226] text-[#F5F7FF]">Scale / $3,500 – $10,000</option>
                  <option className="bg-[#0B1226] text-[#F5F7FF]">Enterprise / $10,000+</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#C3C9E0]">
                Project Details *
              </label>
              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us what you want to build, timeline, and any goals..."
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#030712] px-4 py-2.5 text-base text-[#F5F7FF] placeholder:text-[#8E98BC] focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/30"
              />
            </div>

            {error && (
              <p role="alert" className="rounded-xl border border-rose-400/40 bg-rose-500/15 px-3.5 py-2.5 text-sm font-medium text-rose-200">
                {error}
              </p>
            )}

            <Button type="submit" variant="primary" size="lg" disabled={submitting} className="w-full">
              {submitting ? "Sending..." : "Send Quote Request"} <Send className="h-4 w-4" />
            </Button>
          </form>
        )}
      </GlassCard>
    </div>
  );
}

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:py-20 sm:px-6 lg:px-8">
      <SectionHeading
        badge="Contact & Quotes"
        title="Let’s Build Your"
        highlight="Next Breakthrough"
        description="Share your goals below and we’ll respond at nexnikk@gmail.com with a clear plan and timeline."
      />
      <Suspense fallback={<div className="mt-12 text-center text-base text-[#C3C9E0]">Loading form...</div>}>
        <ContactFormInner />
      </Suspense>
    </div>
  );
}
