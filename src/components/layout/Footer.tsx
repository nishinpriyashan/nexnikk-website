import React from "react";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { NexNikkLogo } from "@/components/ui/NexNikkLogo";
import { TechLogo } from "@/components/ui/TechLogo";
import { siteConfig } from "@/config/site";
import { servicesData } from "@/data/services";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#020510]">
      <div className="mx-auto max-w-7xl px-4 py-14 pb-24 sm:pb-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          {/* Brand */}
          <div className="md:col-span-2 space-y-4">
            <NexNikkLogo size="md" showText showTagline />
            <p className="max-w-md text-base leading-relaxed text-[#C3C9E0]">
              {siteConfig.description}
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href={siteConfig.socials.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="NexNikk on Instagram"
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#0B1226] border border-white/15 text-[#F5F7FF] hover:text-cyan-300 hover:border-cyan-400/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 transition-colors"
              >
                <TechLogo brand="instagram" className="h-5 w-5" monochrome />
              </a>
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#F5F7FF]">
              Explore
            </h3>
            <ul className="mt-4 space-y-1 text-base text-[#C3C9E0]">
              <li>
                <Link href="/software-development" className="inline-flex min-h-[44px] items-center hover:text-cyan-300 transition-colors">
                  Software &amp; Apps
                </Link>
              </li>
              <li>
                <Link href="/services" className="inline-flex min-h-[44px] items-center hover:text-cyan-300 transition-colors">
                  All {servicesData.length} Services
                </Link>
              </li>
              <li>
                <Link href="/portfolio" className="inline-flex min-h-[44px] items-center hover:text-cyan-300 transition-colors">
                  Portfolio
                </Link>
              </li>
              <li>
                <Link href="/about" className="inline-flex min-h-[44px] items-center hover:text-cyan-300 transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/blog" className="inline-flex min-h-[44px] items-center hover:text-cyan-300 transition-colors">
                  Blog
                </Link>
              </li>
              <li>
                <Link href="/contact" className="inline-flex min-h-[44px] items-center hover:text-cyan-300 transition-colors">
                  Request a Quote
                </Link>
              </li>
              <li>
                <Link href="/login" className="inline-flex min-h-[44px] items-center hover:text-cyan-300 transition-colors">
                  Client Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#F5F7FF]">
              Contact
            </h3>
            <ul className="mt-4 space-y-3 text-base text-[#C3C9E0]">
              <li className="flex items-start gap-2.5">
                <Mail className="h-5 w-5 mt-0.5 text-cyan-400 shrink-0" />
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="text-cyan-300 hover:text-cyan-200 underline-offset-4 hover:underline transition-colors break-all"
                >
                  {siteConfig.contact.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="h-5 w-5 mt-0.5 text-violet-400 shrink-0" />
                <span>
                  {siteConfig.contact.isPhoneReady
                    ? siteConfig.contact.phone
                    : "Phone & WhatsApp launching soon"}
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="h-5 w-5 mt-0.5 text-blue-400 shrink-0" />
                <span>{siteConfig.contact.location}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-sm text-[#9AA3C2] sm:flex-row">
          <p>© 2026 {siteConfig.name}. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link href="/privacy" className="inline-flex min-h-[44px] items-center hover:text-cyan-300 transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="inline-flex min-h-[44px] items-center hover:text-cyan-300 transition-colors">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
