"use client";

import React, { useState } from "react";
import { deleteDoc, doc, updateDoc } from "firebase/firestore";
import { CheckCircle2, Star, Trash2, XCircle } from "lucide-react";
import { getFirebaseDb } from "@/lib/firebase/client";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import type { ClientReview } from "@/types/portal";

export function AdminReviewsPanel({ reviews }: { reviews: ClientReview[] }) {
  const [reasons, setReasons] = useState<Record<string, string>>({});

  const approveReview = async (id: string) => {
    const db = getFirebaseDb();
    if (!db) return;
    await updateDoc(doc(db, "reviews", id), {
      status: "approved",
      rejectionReason: "",
    });
  };

  const rejectReview = async (id: string) => {
    const db = getFirebaseDb();
    const reason = (reasons[id] || "").trim() || "Moderated for spam, abuse, or private info.";
    if (!db) return;
    await updateDoc(doc(db, "reviews", id), {
      status: "rejected",
      rejectionReason: reason,
    });
  };

  const removeReview = async (id: string) => {
    const db = getFirebaseDb();
    if (!db) return;
    await deleteDoc(doc(db, "reviews", id));
  };

  return (
    <div className="space-y-4">
      <GlassCard hoverEffect={false} className="p-4 text-sm text-[#C3C9E0]">
        Approve genuine client reviews to publish them on the Home page. Reject only spam, abuse,
        or private information.
      </GlassCard>

      {reviews.length === 0 ? (
        <GlassCard hoverEffect={false}>
          <p className="text-base text-[#C3C9E0]">No client reviews submitted yet.</p>
        </GlassCard>
      ) : (
        reviews.map((r) => (
          <GlassCard key={r.id} hoverEffect={false} className="p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-bold text-[#F5F7FF]">
                  {r.projectTitle} —{" "}
                  <span className="text-cyan-300">
                    {r.showNamePublicly ? r.authorName : `${r.authorName} (Display Anonymous)`}
                  </span>
                </p>
                <div className="mt-1 flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      className={`h-4 w-4 ${
                        n <= r.rating ? "text-amber-400 fill-amber-400" : "text-white/20"
                      }`}
                    />
                  ))}
                </div>
              </div>
              <span className="rounded-full bg-cyan-500/20 px-3 py-1 text-xs font-semibold uppercase text-cyan-300">
                {r.status}
              </span>
            </div>

            <p className="text-base text-[#C3C9E0]">&ldquo;{r.comment}&rdquo;</p>

            <div className="flex flex-wrap items-center gap-2">
              {r.status !== "approved" && (
                <Button size="sm" variant="primary" onClick={() => approveReview(r.id)}>
                  <CheckCircle2 className="h-4 w-4" /> Approve
                </Button>
              )}
              <input
                type="text"
                placeholder="Reason (spam / abuse / private info)"
                value={reasons[r.id] || ""}
                onChange={(e) => setReasons((prev) => ({ ...prev, [r.id]: e.target.value }))}
                className="min-h-[44px] flex-1 min-w-[200px] rounded-xl border border-white/15 bg-[#030712] px-3 py-1.5 text-sm text-[#F5F7FF] placeholder:text-[#8E98BC]"
              />
              {r.status !== "rejected" && (
                <Button size="sm" variant="outline" onClick={() => rejectReview(r.id)}>
                  <XCircle className="h-4 w-4 text-rose-300" /> Reject
                </Button>
              )}
              <button
                type="button"
                aria-label="Delete review"
                onClick={() => removeReview(r.id)}
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-rose-300 hover:bg-rose-500/15 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </GlassCard>
        ))
      )}
    </div>
  );
}
