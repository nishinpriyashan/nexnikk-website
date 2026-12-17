"use client";

import React, { useState } from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { CheckCircle2, Clock, Send, Star, XCircle } from "lucide-react";
import { getFirebaseDb } from "@/lib/firebase/client";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import type { ClientProject, ClientReview } from "@/types/portal";

export function ClientReviewsPanel({
  userId,
  userName,
  projects,
  reviews,
}: {
  userId: string;
  userName: string;
  projects: ClientProject[];
  reviews: ClientReview[];
}) {
  const completedProjects = projects.filter((p) => p.status === "Completed");

  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    completedProjects[0]?.id || ""
  );
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState("");
  const [showNamePublicly, setShowNamePublicly] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const activeProjectId =
    completedProjects.find((p) => p.id === selectedProjectId)?.id ||
    completedProjects[0]?.id ||
    "";
  const activeProject = completedProjects.find((p) => p.id === activeProjectId);
  const existingReview = reviews.find((r) => r.projectId === activeProjectId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSavedMsg(null);

    if (!activeProject) return;
    if (!comment.trim()) {
      setError("Please share a short comment about your experience.");
      return;
    }

    const db = getFirebaseDb();
    if (!db) {
      setError("Firestore is not configured.");
      return;
    }

    setSubmitting(true);
    try {
      await addDoc(collection(db, "reviews"), {
        projectId: activeProject.id,
        projectTitle: activeProject.title,
        clientId: userId,
        authorName: userName || "Verified Client",
        showNamePublicly,
        rating,
        comment: comment.trim(),
        status: "pending",
        createdAt: serverTimestamp(),
      });
      setComment("");
      setSavedMsg("Thank you! Your review has been submitted for admin approval.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not submit your review."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (completedProjects.length === 0) {
    return (
      <GlassCard hoverEffect={false} className="p-8 text-center space-y-2">
        <Star className="mx-auto h-10 w-10 text-cyan-400" />
        <h2 className="text-xl font-bold text-[#F5F7FF]">
          Reviews Unlock After Project Completion
        </h2>
        <p className="mx-auto max-w-md text-base text-[#C3C9E0]">
          Once a project reaches the <strong>Completed</strong> stage, you can leave a verified
          star rating and review right here.
        </p>
      </GlassCard>
    );
  }

  return (
    <div className="space-y-6">
      {completedProjects.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {completedProjects.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelectedProjectId(p.id)}
              className={`min-h-[44px] rounded-xl px-4 py-2 text-sm font-semibold border cursor-pointer ${
                p.id === activeProjectId
                  ? "border-cyan-400 bg-cyan-500/15 text-[#F5F7FF]"
                  : "border-white/12 bg-[#0B1226] text-[#C3C9E0]"
              }`}
            >
              {p.title}
            </button>
          ))}
        </div>
      )}

      {existingReview ? (
        <GlassCard hoverEffect={false} className="p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-lg font-bold text-[#F5F7FF]">
              Your Review for {existingReview.projectTitle}
            </h3>
            {existingReview.status === "approved" ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" /> Approved &amp; Live
              </span>
            ) : existingReview.status === "rejected" ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/20 px-3 py-1 text-xs font-semibold text-rose-200">
                <XCircle className="h-3.5 w-3.5" /> Rejected
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/20 px-3 py-1 text-xs font-semibold text-cyan-300">
                <Clock className="h-3.5 w-3.5" /> Pending Admin Approval
              </span>
            )}
          </div>

          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <Star
                key={n}
                className={`h-5 w-5 ${
                  n <= existingReview.rating
                    ? "text-amber-400 fill-amber-400"
                    : "text-white/20"
                }`}
              />
            ))}
          </div>

          <p className="text-base text-[#C3C9E0]">&ldquo;{existingReview.comment}&rdquo;</p>
          <p className="text-xs text-[#9AA3C2]">
            Display preference:{" "}
            {existingReview.showNamePublicly
              ? `Showing "${existingReview.authorName}" publicly`
              : 'Anonymous ("Verified NexNikk Client")'}
          </p>
          {existingReview.status === "rejected" && existingReview.rejectionReason && (
            <p className="text-sm text-rose-200">
              Note: {existingReview.rejectionReason}
            </p>
          )}
        </GlassCard>
      ) : (
        <GlassCard hoverEffect={false} className="p-6 sm:p-8 max-w-2xl space-y-5">
          <div>
            <h2 className="text-xl font-bold text-[#F5F7FF]">
              Rate Your Experience — {activeProject?.title}
            </h2>
            <p className="mt-1 text-sm text-[#C3C9E0]">
              Reviews are checked only for spam, abuse, or private details before appearing on the
              NexNikk home page.
            </p>
          </div>

          {savedMsg && (
            <p className="rounded-xl border border-emerald-400/40 bg-emerald-500/15 p-3.5 text-sm text-emerald-200">
              {savedMsg}
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#C3C9E0]">
                Star Rating *
              </label>
              <div className="mt-2 flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    aria-label={`Rate ${n} out of 5 stars`}
                    onClick={() => setRating(n)}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-[#030712] hover:border-amber-400 cursor-pointer"
                  >
                    <Star
                      className={`h-5 w-5 ${
                        n <= rating ? "text-amber-400 fill-amber-400" : "text-white/25"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#C3C9E0]">
                Your Review *
              </label>
              <textarea
                required
                rows={4}
                maxLength={1000}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share how working with NexNikk went..."
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#030712] px-4 py-2.5 text-base text-[#F5F7FF] placeholder:text-[#8E98BC] focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <label className="inline-flex min-h-[44px] items-center gap-2.5 text-sm text-[#C3C9E0] cursor-pointer">
              <input
                type="checkbox"
                checked={showNamePublicly}
                onChange={(e) => setShowNamePublicly(e.target.checked)}
                className="h-4 w-4 rounded accent-cyan-400"
              />
              <span>Show my name ({userName}) publicly with this review</span>
            </label>

            {error && (
              <p role="alert" className="text-sm text-rose-200">
                {error}
              </p>
            )}

            <div>
              <Button type="submit" variant="primary" size="md" disabled={submitting}>
                <Send className="h-4 w-4" />
                {submitting ? "Submitting..." : "Submit Review"}
              </Button>
            </div>
          </form>
        </GlassCard>
      )}
    </div>
  );
}
