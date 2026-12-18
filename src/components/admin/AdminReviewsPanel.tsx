"use client";

import React, { useState } from "react";
import { addDoc, collection, deleteDoc, doc, serverTimestamp, updateDoc } from "firebase/firestore";
import { CheckCircle2, Plus, Star, Trash2, XCircle } from "lucide-react";
import { getFirebaseDb } from "@/lib/firebase/client";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import type { ClientReview } from "@/types/portal";

export function AdminReviewsPanel({ reviews }: { reviews: ClientReview[] }) {
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [authorName, setAuthorName] = useState("");
  const [projectTitle, setProjectTitle] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [showNamePublicly, setShowNamePublicly] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  const addClientReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    const db = getFirebaseDb();
    if (!db) {
      setFormError("Firestore is not configured.");
      return;
    }
    if (!authorName.trim() || !projectTitle.trim() || !comment.trim()) {
      setFormError("Client name, project/service title, and feedback comment are required.");
      return;
    }

    setSaving(true);
    try {
      await addDoc(collection(db, "reviews"), {
        projectId: "admin-curated",
        projectTitle: projectTitle.trim(),
        clientId: "admin-curated",
        authorName: authorName.trim(),
        showNamePublicly,
        rating,
        comment: comment.trim().slice(0, 1000),
        status: "approved",
        rejectionReason: "",
        createdAt: serverTimestamp(),
      });
      setAuthorName("");
      setProjectTitle("");
      setRating(5);
      setComment("");
      setShowNamePublicly(true);
      setFormSuccess("Review published! It is now live on the Home page.");
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not publish review.");
    } finally {
      setSaving(false);
    }
  };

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

  const inputClass =
    "min-h-[44px] w-full rounded-xl border border-white/15 bg-[#030712] px-3.5 py-2 text-base text-[#F5F7FF] placeholder:text-[#8E98BC] focus:border-cyan-400 focus:outline-none";

  return (
    <div className="space-y-6">
      <GlassCard hoverEffect={false} className="p-6 space-y-4">
        <div>
          <h2 className="text-lg font-bold text-[#F5F7FF]">Add Real Client Feedback</h2>
          <p className="text-sm text-[#C3C9E0] mt-1">
            Publish real reviews you received via email, Instagram, or completed projects. Published
            reviews appear immediately in &ldquo;What Our Clients Say&rdquo; on the Home page.
          </p>
        </div>

        <form onSubmit={addClientReview} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#C3C9E0] mb-1.5">
                Client Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Amal Perera / Studio K"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#C3C9E0] mb-1.5">
                Project or Service *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Business Website & Brand Design"
                value={projectTitle}
                onChange={(e) => setProjectTitle(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="block text-xs font-semibold uppercase tracking-wider text-[#C3C9E0] mb-1.5">
                Star Rating
              </span>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    aria-label={`Rate ${n} star${n > 1 ? "s" : ""}`}
                    onClick={() => setRating(n)}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-[#030712] hover:border-amber-400/50 cursor-pointer"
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

            <label className="inline-flex min-h-[44px] items-center gap-2 text-sm text-[#C3C9E0] cursor-pointer">
              <input
                type="checkbox"
                checked={showNamePublicly}
                onChange={(e) => setShowNamePublicly(e.target.checked)}
                className="h-4 w-4 accent-cyan-400"
              />
              Show client name publicly
            </label>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#C3C9E0] mb-1.5">
              Client Feedback *
            </label>
            <textarea
              required
              rows={3}
              maxLength={1000}
              placeholder="Paste the client's real feedback or quote..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className={inputClass}
            />
          </div>

          {formError && (
            <p role="alert" className="text-sm text-rose-200">
              {formError}
            </p>
          )}
          {formSuccess && <p className="text-sm text-emerald-300">{formSuccess}</p>}

          <Button type="submit" variant="primary" size="sm" disabled={saving}>
            <Plus className="h-4 w-4" />
            {saving ? "Publishing..." : "Publish Review to Home Page"}
          </Button>
        </form>
      </GlassCard>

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
