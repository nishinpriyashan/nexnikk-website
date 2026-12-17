"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { NexNikkLogo } from "@/components/ui/NexNikkLogo";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/components/providers/AuthProvider";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/software-development", label: "Software & Apps" },
  { href: "/services", label: "Services" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/about", label: "About" },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const { user, role } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const portalHref = user ? (role === "admin" ? "/admin" : "/dashboard") : "/login";
  const portalLabel = user ? (role === "admin" ? "Admin" : "Dashboard") : "Portal";

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-white/10 bg-[#030712]/88 backdrop-blur-xl">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            aria-label="NexNikk Home"
            className="inline-flex min-h-[44px] items-center rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
          >
            <NexNikkLogo size="md" showText />
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
            {navLinks.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "inline-flex min-h-[44px] items-center rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300",
                    active
                      ? "bg-[#0B1226] text-cyan-300 border border-cyan-400/30"
                      : "text-[#C3C9E0] hover:text-[#F5F7FF] hover:bg-[#0B1226]/70"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="hidden lg:flex items-center gap-2.5">
            <Button href={portalHref} variant="secondary" size="sm">
              {portalLabel}
            </Button>
            <Button href="/contact" variant="primary" size="sm">
              Start Project
            </Button>
          </div>

          {/* Mobile / Tablet Menu Button */}
          <div className="flex lg:hidden items-center">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#0B1226] border border-white/15 text-[#F5F7FF] hover:border-cyan-400/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Slide-out Mobile Drawer */}
      <div
        className={cn(
          "fixed inset-0 z-50 lg:hidden transition-opacity duration-300",
          mobileOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        )}
        aria-hidden={!mobileOpen}
      >
        <div
          onClick={() => setMobileOpen(false)}
          className="absolute inset-0 bg-[#02040a]/80 backdrop-blur-sm"
        />

        <aside
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation menu"
          className={cn(
            "absolute inset-y-0 right-0 flex w-80 max-w-[85vw] flex-col justify-between border-l border-white/12 bg-[#030712] p-5 shadow-2xl transition-transform duration-300 ease-out",
            mobileOpen ? "translate-x-0" : "translate-x-full"
          )}
        >
          <div>
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <NexNikkLogo size="sm" showText />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#0B1226] border border-white/15 text-[#F5F7FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="mt-5 space-y-1.5" aria-label="Mobile navigation">
              {navLinks.map((link) => {
                const active =
                  link.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex min-h-[44px] items-center rounded-xl px-4 py-2.5 text-base font-semibold transition-colors",
                      active
                        ? "bg-[#0B1226] text-cyan-300 border border-cyan-400/30"
                        : "text-[#C3C9E0] hover:text-[#F5F7FF] hover:bg-[#0B1226]"
                    )}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="space-y-3 border-t border-white/10 pt-4">
            <Button
              href={portalHref}
              variant="secondary"
              size="md"
              className="w-full"
              onClick={() => setMobileOpen(false)}
            >
              {user ? portalLabel : "Client Portal"}
            </Button>
            <Button
              href="/contact"
              variant="primary"
              size="md"
              className="w-full"
              onClick={() => setMobileOpen(false)}
            >
              Start a Project
            </Button>
          </div>
        </aside>
      </div>
    </>
  );
}
