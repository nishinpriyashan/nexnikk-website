"use client";

import React, { useEffect, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { CheckCircle2, Star } from "lucide-react";
import { getFirebaseDb } from "@/lib/firebase/client";
import { GlassCard } from "@/components/ui/GlassCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { ClientReview } from "@/types/portal";

/**
 * Displays ONLY admin-approved real client reviews from Firestore.
 * Completely hidden when there are zero approved reviews (never shows fake reviews).
 */
export function ApprovedReviewsSection() {
  const [reviews, setReviews] = useState<ClientReview[]>([]);

  useEffect(() => {
    const db = getFirebaseDb();
    if (!db) return;

    const q = query(collection(db, "reviews"), where("status", "==", "approved"));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setReviews(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<ClientReview, "id">),
          }))
        );
      },
      () => {
        setReviews([]);
      }
    );
    return () => unsub();
  }, []);

  if (reviews.length === 0) {
    return null;
  }

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <SectionHeading
        badge="Verified Reviews"
        title="What Our"
        highlight="Clients Say"
        description="Real feedback submitted by clients after completing their projects with NexNikk."
      />

      <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {reviews.map((r) => (
          <GlassCard key={r.id} hoverEffect={false} className="flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1" aria-label={`${r.rating} out of 5 stars`}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      className={`h-4 w-4 ${
                        n <= r.rating ? "text-amber-400 fill-amber-400" : "text-white/20"
                      }`}
                    />
                  ))}
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Verified
                </span>
              </div>

              <p className="mt-4 text-base leading-relaxed text-[#F5F7FF]">
                &ldquo;{r.comment}&rdquo;
              </p>
            </div>

            <div className="mt-5 border-t border-white/10 pt-3 text-sm">
              <p className="font-semibold text-[#F5F7FF]">
                {r.showNamePublicly ? r.authorName : "Verified NexNikk Client"}
              </p>
              <p className="text-xs text-[#9AA3C2]">{r.projectTitle}</p>
            </div>
          </GlassCard>
        ))}
      </div>
    </section>
  );
}
