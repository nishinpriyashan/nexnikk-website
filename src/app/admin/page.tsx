"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { sendEmailVerification } from "firebase/auth";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import {
  CheckCircle2,
  Circle,
  LogIn,
  LogOut,
  MailCheck,
  MessageSquare,
  Paperclip,
  Plus,
  Send,
  ShieldAlert,
  Trash2,
  Upload,
} from "lucide-react";
import { ADMIN_EMAIL, useAuth } from "@/components/providers/AuthProvider";
import { getFirebaseDb, getFirebaseStorage } from "@/lib/firebase/client";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import { NexNikkLogo } from "@/components/ui/NexNikkLogo";
import { GoogleIcon } from "@/components/ui/TechLogo";
import { AdminPaymentsPanel } from "@/components/admin/AdminPaymentsPanel";
import { AdminReviewsPanel } from "@/components/admin/AdminReviewsPanel";
import { AdminEmailLogsPanel, type EmailLogDoc } from "@/components/admin/AdminEmailLogsPanel";
import { servicesData } from "@/data/services";
import {
  PROJECT_STAGES,
  STAGE_PROGRESS_MAP,
  type BankDetails,
  type ClientProject,
  type ClientReview,
  type PaymentInvoice,
  type ProjectMessage,
  type ProjectStage,
} from "@/types/portal";

type AdminTab =
  | "enquiries"
  | "projects_requests"
  | "clients"
  | "payments"
  | "reviews"
  | "email_logs"
  | "services"
  | "portfolio"
  | "blog";

interface EnquiryDoc {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  serviceInterest?: string;
  budgetRange?: string;
  message: string;
  source?: string;
  status: string;
}

interface ClientUserDoc {
  id: string;
  displayName?: string;
  email?: string;
  phone?: string;
  company?: string;
  role?: string;
}

interface GenericDoc {
  id: string;
  title?: string;
  category?: string;
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const { user, loading, configured, signIn, signInWithGoogle, signOut } = useAuth();

  const [adminEmailInput, setAdminEmailInput] = useState("");
  const [adminPasswordInput, setAdminPasswordInput] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [verificationSent, setVerificationSent] = useState(false);
  const [firestoreError, setFirestoreError] = useState<string | null>(null);

  const [tab, setTab] = useState<AdminTab>("enquiries");
  const [enquiries, setEnquiries] = useState<EnquiryDoc[]>([]);
  const [clientProjects, setClientProjects] = useState<ClientProject[]>([]);
  const [clients, setClients] = useState<ClientUserDoc[]>([]);
  const [payments, setPayments] = useState<PaymentInvoice[]>([]);
  const [reviews, setReviews] = useState<ClientReview[]>([]);
  const [emailLogs, setEmailLogs] = useState<EmailLogDoc[]>([]);
  const [studioBank, setStudioBank] = useState<BankDetails | null>(null);

  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [projectMessages, setProjectMessages] = useState<ProjectMessage[]>([]);
  const [adminReply, setAdminReply] = useState("");
  const [replyAttachment, setReplyAttachment] = useState<File | null>(null);
  const [sendingReply, setSendingReply] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [statusNote, setStatusNote] = useState("");

  const [services, setServices] = useState<GenericDoc[]>([]);
  const [portfolioProjects, setPortfolioProjects] = useState<GenericDoc[]>([]);
  const [blogPosts, setBlogPosts] = useState<GenericDoc[]>([]);

  const [newClientUid, setNewClientUid] = useState("");
  const [newProjectTitle, setNewProjectTitle] = useState("");
  const [newBlogTitle, setNewBlogTitle] = useState("");
  const [newBlogExcerpt, setNewBlogExcerpt] = useState("");
  const [newPortfolioTitle, setNewPortfolioTitle] = useState("");
  const [confirmDeleteEnquiryId, setConfirmDeleteEnquiryId] = useState<string | null>(null);
  const [confirmDeleteClientId, setConfirmDeleteClientId] = useState<string | null>(null);

  const isDesignatedAdmin = Boolean(user) && user?.email?.toLowerCase() === ADMIN_EMAIL;

  useEffect(() => {
    const db = getFirebaseDb();
    if (!db || !isDesignatedAdmin) return;

    const u1 = onSnapshot(
      query(collection(db, "enquiries"), orderBy("createdAt", "desc")),
      (s) => {
        setFirestoreError(null);
        setEnquiries(s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<EnquiryDoc, "id">) })));
      },
      (err) => setFirestoreError(err.message || "Unable to read enquiries from Firestore.")
    );
    const u2 = onSnapshot(
      collection(db, "clientProjects"),
      (s) => {
        const list = s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ClientProject, "id">) }));
        setClientProjects(list);
        if (list.length > 0 && !selectedProjectId) {
          setSelectedProjectId(list[0].id);
        }
      },
      () => {}
    );
    const u3 = onSnapshot(
      collection(db, "users"),
      (s) =>
        setClients(
          s.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<ClientUserDoc, "id">) }))
            .filter((u) => u.email?.toLowerCase() !== ADMIN_EMAIL && u.role !== "admin")
        ),
      () => {}
    );
    const u4 = onSnapshot(
      collection(db, "payments"),
      (s) => setPayments(s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PaymentInvoice, "id">) }))),
      () => {}
    );
    const u5 = onSnapshot(
      collection(db, "reviews"),
      (s) => setReviews(s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ClientReview, "id">) }))),
      () => {}
    );
    const u6 = onSnapshot(
      query(collection(db, "emailLogs"), orderBy("updatedAt", "desc")),
      (s) => setEmailLogs(s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<EmailLogDoc, "id">) }))),
      () => {}
    );
    const u7 = onSnapshot(
      doc(db, "settings", "billing"),
      (s) => {
        if (s.exists()) setStudioBank(s.data() as BankDetails);
      },
      () => {}
    );
    const u8 = onSnapshot(
      collection(db, "services"),
      (s) => setServices(s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<GenericDoc, "id">) }))),
      () => {}
    );
    const u9 = onSnapshot(
      collection(db, "projects"),
      (s) => setPortfolioProjects(s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<GenericDoc, "id">) }))),
      () => {}
    );
    const u10 = onSnapshot(
      collection(db, "blogPosts"),
      (s) => setBlogPosts(s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<GenericDoc, "id">) }))),
      () => {}
    );

    return () => {
      u1();
      u2();
      u3();
      u4();
      u5();
      u6();
      u7();
      u8();
      u9();
      u10();
    };
  }, [isDesignatedAdmin, selectedProjectId]);

  useEffect(() => {
    const db = getFirebaseDb();
    if (!db || !isDesignatedAdmin || !selectedProjectId) return;
    const msgQ = query(
      collection(db, "clientProjects", selectedProjectId, "messages"),
      orderBy("createdAt", "asc")
    );
    const unsub = onSnapshot(msgQ, (snap) => {
      setProjectMessages(
        snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ProjectMessage, "id">) }))
      );
    });
    return () => unsub();
  }, [isDesignatedAdmin, selectedProjectId]);

  // Clear unreadByAdmin when admin inspects a project
  useEffect(() => {
    const db = getFirebaseDb();
    const sel = clientProjects.find((c) => c.id === selectedProjectId);
    if (!db || tab !== "projects_requests" || !sel || !sel.unreadByAdmin) return;
    updateDoc(doc(db, "clientProjects", sel.id), { unreadByAdmin: 0 }).catch(() => {});
  }, [tab, selectedProjectId, clientProjects]);

  const inputClass =
    "min-h-[44px] rounded-xl border border-white/15 bg-[#030712] px-3.5 py-2 text-base text-[#F5F7FF] placeholder:text-[#8E98BC] focus:border-cyan-400 focus:outline-none";

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (adminEmailInput.trim().toLowerCase() !== ADMIN_EMAIL) {
      setAuthError(`Admin access is restricted strictly to ${ADMIN_EMAIL}.`);
      return;
    }
    setAuthSubmitting(true);
    try {
      await signIn(adminEmailInput.trim(), adminPasswordInput);
      setAdminPasswordInput("");
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Invalid admin credentials.");
    } finally {
      setAuthSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-24 text-center text-base text-[#C3C9E0]">
        Verifying admin access...
      </div>
    );
  }

  if (!user) {
    return (
      <section className="mx-auto flex min-h-[75vh] max-w-md items-center px-4 py-16">
        <GlassCard className="w-full p-7 sm:p-8 space-y-6" hoverEffect={false}>
          <div className="text-center space-y-2">
            <div className="flex justify-center">
              <NexNikkLogo size="md" showText={false} />
            </div>
            <p className="text-xs font-semibold uppercase tracking-widest text-cyan-300">
              Restricted Access
            </p>
            <h1 className="text-2xl font-bold text-[#F5F7FF]">NexNikk Admin Login</h1>
            <p className="text-sm text-[#C3C9E0]">
              Only <span className="font-semibold text-cyan-300">{ADMIN_EMAIL}</span> is authorized
              to access the admin control center.
            </p>
          </div>

          <form onSubmit={handleAdminLogin} autoComplete="off" className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#C3C9E0]">
                Admin Email
              </label>
              <input
                type="email"
                autoComplete="off"
                readOnly
                onFocus={(e) => e.currentTarget.removeAttribute("readonly")}
                required
                placeholder="nexnikk@gmail.com"
                value={adminEmailInput}
                onChange={(e) => setAdminEmailInput(e.target.value)}
                className={`mt-1.5 w-full ${inputClass}`}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#C3C9E0]">
                Password
              </label>
              <input
                type="password"
                autoComplete="new-password"
                readOnly
                onFocus={(e) => e.currentTarget.removeAttribute("readonly")}
                required
                value={adminPasswordInput}
                onChange={(e) => setAdminPasswordInput(e.target.value)}
                placeholder="Enter admin password"
                className={`mt-1.5 w-full ${inputClass}`}
              />
            </div>

            {authError && (
              <p
                role="alert"
                className="rounded-xl border border-rose-400/40 bg-rose-500/15 px-3 py-2 text-sm font-medium text-rose-200"
              >
                {authError}
              </p>
            )}

            <Button
              type="submit"
              variant="primary"
              className="w-full"
              disabled={authSubmitting || !configured}
            >
              <LogIn className="h-4 w-4" />
              {authSubmitting ? "Signing In..." : "Sign In to Admin"}
            </Button>
          </form>

          <div className="relative flex items-center justify-center text-xs text-[#9AA3C2]">
            <span className="h-px flex-1 bg-white/10" />
            <span className="px-3">or</span>
            <span className="h-px flex-1 bg-white/10" />
          </div>

          <Button
            type="button"
            variant="secondary"
            className="w-full"
            disabled={authSubmitting || !configured}
            onClick={async () => {
              setAuthError(null);
              setAuthSubmitting(true);
              try {
                await signInWithGoogle();
              } catch (err) {
                setAuthError(err instanceof Error ? err.message : "Google sign-in failed.");
              } finally {
                setAuthSubmitting(false);
              }
            }}
          >
            <GoogleIcon className="h-5 w-5" /> Sign In with Google ({ADMIN_EMAIL})
          </Button>
        </GlassCard>
      </section>
    );
  }

  if (!isDesignatedAdmin) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24">
        <GlassCard hoverEffect={false} className="p-8 text-center space-y-4">
          <ShieldAlert className="mx-auto h-10 w-10 text-rose-400" />
          <h1 className="text-2xl font-bold text-[#F5F7FF]">Admin Access Restricted</h1>
          <p className="text-base text-[#C3C9E0]">
            Signed in as <code>{user.email}</code>. Only{" "}
            <span className="font-semibold text-cyan-300">{ADMIN_EMAIL}</span> can access the admin
            dashboard.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button href="/dashboard" variant="primary" size="sm">
              Go to Client Dashboard
            </Button>
            <Button variant="outline" size="sm" onClick={() => signOut()}>
              Sign Out
            </Button>
          </div>
        </GlassCard>
      </div>
    );
  }

  const db = getFirebaseDb();
  const storage = getFirebaseStorage();
  const selectedProject = clientProjects.find((cp) => cp.id === selectedProjectId) || null;

  const updateProjectStage = async (cp: ClientProject, nextStage: ProjectStage) => {
    if (!db) return;
    const nextPercent = STAGE_PROGRESS_MAP[nextStage];
    const historyEntry = {
      stage: nextStage,
      note: statusNote.trim() || `Project moved to ${nextStage} (${nextPercent}%).`,
      at: new Date().toISOString(),
      by: ADMIN_EMAIL,
    };

    await updateDoc(doc(db, "clientProjects", cp.id), {
      status: nextStage,
      progressPercent: nextPercent,
      history: [...(cp.history || []), historyEntry],
      updatedAt: serverTimestamp(),
    });

    await addDoc(collection(db, "notifications"), {
      userId: cp.clientId,
      title: `Project Update: ${nextStage}`,
      body: `"${cp.title}" is now ${nextStage} (${nextPercent}%). ${statusNote.trim()}`,
      type: "status",
      projectId: cp.id,
      read: false,
      createdAt: serverTimestamp(),
    });
    setStatusNote("");
  };

  const toggleMilestone = async (cp: ClientProject, idx: number) => {
    if (!db || !cp.milestones) return;
    const updated = cp.milestones.map((m, i) => (i === idx ? { ...m, done: !m.done } : m));
    await updateDoc(doc(db, "clientProjects", cp.id), {
      milestones: updated,
      updatedAt: serverTimestamp(),
    });
  };

  const handleAdminReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!db || !selectedProject) return;
    if (!adminReply.trim() && !replyAttachment) return;

    setSendingReply(true);
    try {
      let attachmentUrl = "";
      let attachmentName = "";
      let attachmentType = "";

      if (replyAttachment && storage) {
        const storagePath = `clients/${selectedProject.clientId}/${selectedProject.id}/messages/${Date.now()}_${replyAttachment.name}`;
        const storageRef = ref(storage, storagePath);
        await uploadBytes(storageRef, replyAttachment);
        attachmentUrl = await getDownloadURL(storageRef);
        attachmentName = replyAttachment.name;
        attachmentType = replyAttachment.type || "application/octet-stream";
      }

      await addDoc(collection(db, "clientProjects", selectedProject.id, "messages"), {
        senderId: user.uid,
        senderRole: "admin",
        text: adminReply.trim() || `Attached file: ${attachmentName}`,
        ...(attachmentUrl ? { attachmentUrl, attachmentName, attachmentType } : {}),
        createdAt: serverTimestamp(),
      });

      await updateDoc(doc(db, "clientProjects", selectedProject.id), {
        unreadByClient: (selectedProject.unreadByClient || 0) + 1,
        unreadByAdmin: 0,
      });

      await addDoc(collection(db, "notifications"), {
        userId: selectedProject.clientId,
        title: `New Message on "${selectedProject.title}"`,
        body: adminReply.trim().slice(0, 140) || `Attachment: ${attachmentName}`,
        type: "message",
        projectId: selectedProject.id,
        read: false,
        createdAt: serverTimestamp(),
      });

      setAdminReply("");
      setReplyAttachment(null);
    } finally {
      setSendingReply(false);
    }
  };

  const handleDeliverableUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !db || !storage || !selectedProject) return;
    setUploadingFile(true);
    try {
      const storagePath = `clients/${selectedProject.clientId}/${selectedProject.id}/deliverables/${Date.now()}_${file.name}`;
      const storageRef = ref(storage, storagePath);
      await uploadBytes(storageRef, file);
      const downloadUrl = await getDownloadURL(storageRef);
      await addDoc(collection(db, "clientProjects", selectedProject.id, "files"), {
        name: file.name,
        storagePath,
        downloadUrl,
        size: file.size,
        category: "deliverable",
        uploadedBy: user.uid,
        createdAt: serverTimestamp(),
      });
      await addDoc(collection(db, "notifications"), {
        userId: selectedProject.clientId,
        title: `New Deliverable Ready`,
        body: `"${file.name}" was uploaded to "${selectedProject.title}".`,
        type: "status",
        projectId: selectedProject.id,
        read: false,
        createdAt: serverTimestamp(),
      });
    } finally {
      setUploadingFile(false);
      e.target.value = "";
    }
  };

  const seedServicesToFirestore = async () => {
    if (!db) return;
    for (const s of servicesData) {
      await setDoc(doc(db, "services", s.slug), {
        title: s.title,
        slug: s.slug,
        shortDesc: s.shortDesc,
        category: s.category,
        isActive: true,
      });
    }
  };

  const totalUnreadMessages = clientProjects.reduce((s, p) => s + (p.unreadByAdmin || 0), 0);
  const pendingPayments = payments.filter((p) => p.status === "Under Review").length;
  const pendingReviews = reviews.filter((r) => r.status === "pending").length;
  const failedEmails = emailLogs.filter((l) => l.status === "failed").length;

  const tabs: Array<{ key: AdminTab; label: string; badge?: number }> = [
    { key: "enquiries", label: `Enquiries (${enquiries.length})` },
    {
      key: "projects_requests",
      label: `Projects & Requests (${clientProjects.length})`,
      badge: totalUnreadMessages,
    },
    { key: "clients", label: `Clients (${clients.length})` },
    { key: "payments", label: `Payments (${payments.length})`, badge: pendingPayments },
    { key: "reviews", label: `Reviews (${reviews.length})`, badge: pendingReviews },
    { key: "email_logs", label: `Email Logs (${emailLogs.length})`, badge: failedEmails },
    { key: "services", label: `Services (${services.length})` },
    { key: "portfolio", label: `Portfolio (${portfolioProjects.length})` },
    { key: "blog", label: `Blog (${blogPosts.length})` },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      {!user.emailVerified && (
        <GlassCard
          hoverEffect={false}
          className="p-4 flex flex-wrap items-center justify-between gap-3 border-amber-400/40 bg-amber-500/10"
        >
          <div className="flex items-center gap-2.5 text-sm text-amber-200">
            <MailCheck className="h-5 w-5 shrink-0 text-amber-300" />
            <span>
              {verificationSent
                ? `Verification email sent to ${ADMIN_EMAIL}. Click the link in your inbox, then refresh.`
                : `Verify ${ADMIN_EMAIL} once so Firestore & Storage rules allow all admin reads/writes.`}
            </span>
          </div>
          {!verificationSent && (
            <Button
              type="button"
              size="sm"
              variant="primary"
              onClick={async () => {
                await sendEmailVerification(user);
                setVerificationSent(true);
              }}
            >
              Send Verification Email
            </Button>
          )}
        </GlassCard>
      )}

      {firestoreError && (
        <GlassCard
          hoverEffect={false}
          className="p-4 border-rose-400/40 bg-rose-500/15 text-sm text-rose-200"
        >
          Firestore error: {firestoreError}
        </GlassCard>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-cyan-300">
            NexNikk Control Center • {ADMIN_EMAIL}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F7FF]">Admin Dashboard</h1>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={async () => {
            await signOut();
            router.push("/");
          }}
        >
          <LogOut className="h-4 w-4" /> Sign Out
        </Button>
      </div>

      {/* Scrollable Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all cursor-pointer ${
              tab === t.key
                ? "bg-gradient-brand text-[#F5F7FF]"
                : "bg-[#0B1226] border border-white/12 text-[#C3C9E0] hover:text-[#F5F7FF]"
            }`}
          >
            <span>{t.label}</span>
            {Boolean(t.badge && t.badge > 0) && (
              <span className="rounded-full bg-cyan-400 px-2 py-0.5 text-[11px] font-bold text-[#030712]">
                {t.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* 1. ENQUIRIES */}
      {tab === "enquiries" && (
        <div className="grid gap-4">
          {enquiries.length === 0 ? (
            <GlassCard hoverEffect={false}>
              <p className="text-base text-[#C3C9E0]">No enquiries yet.</p>
            </GlassCard>
          ) : (
            enquiries.map((e) => (
              <GlassCard
                key={e.id}
                hoverEffect={false}
                className="p-5 flex flex-wrap justify-between gap-4"
              >
                <div className="space-y-1 max-w-2xl">
                  <p className="font-bold text-[#F5F7FF]">
                    {e.name}{" "}
                    <span className="text-sm font-normal text-cyan-300">({e.email})</span>
                  </p>
                  <p className="text-xs text-[#9AA3C2]">
                    {e.serviceInterest} • {e.budgetRange} • Source: {e.source || "contact_form"}
                    {e.phone ? ` • ${e.phone}` : ""}
                    {e.company ? ` • ${e.company}` : ""}
                  </p>
                  <p className="text-base text-[#C3C9E0] pt-1 whitespace-pre-wrap">{e.message}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2 self-start">
                  <select
                    value={e.status}
                    onChange={async (ev) => {
                      if (db) await updateDoc(doc(db, "enquiries", e.id), { status: ev.target.value });
                    }}
                    className="min-h-[44px] rounded-xl border border-white/15 bg-[#030712] px-3 py-1.5 text-sm text-[#F5F7FF]"
                  >
                    <option value="new" className="bg-[#0B1226]">New</option>
                    <option value="in_review" className="bg-[#0B1226]">In Review</option>
                    <option value="replied" className="bg-[#0B1226]">Replied</option>
                    <option value="archived" className="bg-[#0B1226]">Archived</option>
                  </select>

                  {confirmDeleteEnquiryId === e.id ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={async () => {
                          if (!db) return;
                          await deleteDoc(doc(db, "enquiries", e.id));
                          setConfirmDeleteEnquiryId(null);
                        }}
                        className="min-h-[44px] rounded-xl border border-rose-400/50 bg-rose-500/20 px-3 text-xs font-semibold text-rose-200 hover:bg-rose-500/30 cursor-pointer"
                      >
                        Confirm Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteEnquiryId(null)}
                        className="min-h-[44px] rounded-xl border border-white/15 bg-[#030712] px-3 text-xs font-semibold text-[#C3C9E0] hover:text-[#F5F7FF] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      aria-label={`Delete enquiry from ${e.name}`}
                      onClick={() => setConfirmDeleteEnquiryId(e.id)}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-[#030712] text-rose-300 hover:border-rose-400/50 hover:bg-rose-500/15 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </GlassCard>
            ))
          )}
        </div>
      )}

      {/* 2. PROJECTS & REQUESTS */}
      {tab === "projects_requests" && (
        <div className="space-y-6">
          <GlassCard hoverEffect={false} className="p-6">
            <h2 className="font-bold text-[#F5F7FF] mb-4">Assign New Client Project</h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!db || !newClientUid.trim() || !newProjectTitle.trim()) return;
                const matchedClient = clients.find((c) => c.id === newClientUid.trim());
                await addDoc(collection(db, "clientProjects"), {
                  clientId: newClientUid.trim(),
                  clientEmail: matchedClient?.email || "",
                  clientName: matchedClient?.displayName || "Client",
                  title: newProjectTitle.trim(),
                  status: "Submitted",
                  progressPercent: 10,
                  nextMilestone: "Initial Review & Scoping",
                  history: [
                    {
                      stage: "Submitted",
                      note: "Assigned by NexNikk Admin.",
                      at: new Date().toISOString(),
                      by: ADMIN_EMAIL,
                    },
                  ],
                  unreadByClient: 0,
                  unreadByAdmin: 0,
                  createdAt: serverTimestamp(),
                  updatedAt: serverTimestamp(),
                });
                setNewClientUid("");
                setNewProjectTitle("");
              }}
              className="grid gap-3 sm:grid-cols-3"
            >
              <input
                type="text"
                required
                placeholder="Client Firebase UID"
                value={newClientUid}
                onChange={(e) => setNewClientUid(e.target.value)}
                className={inputClass}
              />
              <input
                type="text"
                required
                placeholder="Project Title"
                value={newProjectTitle}
                onChange={(e) => setNewProjectTitle(e.target.value)}
                className={inputClass}
              />
              <Button type="submit" variant="primary" size="sm">
                <Plus className="h-4 w-4" /> Create Client Project
              </Button>
            </form>
          </GlassCard>

          <div className="grid gap-4 md:grid-cols-2">
            {clientProjects.map((cp) => (
              <GlassCard
                key={cp.id}
                hoverEffect={false}
                className={`p-5 space-y-3 ${
                  selectedProjectId === cp.id ? "border-cyan-400/70" : ""
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedProjectId(cp.id)}
                    className="text-left font-bold text-[#F5F7FF] hover:text-cyan-300 cursor-pointer"
                  >
                    {cp.title}
                  </button>
                  <span className="text-xs font-semibold text-cyan-300">
                    {cp.status} ({cp.progressPercent}%)
                  </span>
                </div>
                <p className="text-xs text-[#9AA3C2] break-all">
                  Client: {cp.clientName || cp.clientEmail || cp.clientId}
                </p>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={cp.status}
                    onChange={(ev) => updateProjectStage(cp, ev.target.value as ProjectStage)}
                    className="min-h-[44px] rounded-xl border border-white/15 bg-[#030712] px-3 py-1.5 text-sm text-[#F5F7FF]"
                  >
                    {PROJECT_STAGES.map((st) => (
                      <option key={st} value={st} className="bg-[#0B1226]">
                        {st} ({STAGE_PROGRESS_MAP[st]}%)
                      </option>
                    ))}
                  </select>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => setSelectedProjectId(cp.id)}
                  >
                    <MessageSquare className="h-4 w-4" /> Manage
                    {Boolean(cp.unreadByAdmin && cp.unreadByAdmin > 0) && (
                      <span className="rounded-full bg-cyan-400 px-1.5 py-0.5 text-[10px] font-bold text-[#030712]">
                        {cp.unreadByAdmin}
                      </span>
                    )}
                  </Button>
                </div>
              </GlassCard>
            ))}
          </div>

          {selectedProject && (
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Left: Request Details, Status Note & Milestones */}
              <GlassCard hoverEffect={false} className="p-6 space-y-5">
                <h3 className="text-lg font-bold text-[#F5F7FF]">
                  Request Specs &amp; Milestones — {selectedProject.title}
                </h3>

                {selectedProject.requestDetails ? (
                  <div className="space-y-2 rounded-xl border border-white/10 bg-[#030712]/65 p-4 text-sm text-[#C3C9E0]">
                    <p><strong>Type:</strong> {selectedProject.requestDetails.projectType}</p>
                    <p><strong>Goals:</strong> {selectedProject.requestDetails.goals}</p>
                    <p><strong>Features:</strong> {selectedProject.requestDetails.features}</p>
                    <p><strong>Budget / Deadline:</strong> {selectedProject.requestDetails.budget} • {selectedProject.requestDetails.deadline || "Flexible"}</p>
                    {selectedProject.requestDetails.llmDetails && (
                      <div className="mt-2 border-t border-white/10 pt-2 text-cyan-200 space-y-1">
                        <p className="font-semibold">LLM Project Details:</p>
                        <p>Use Case: {selectedProject.requestDetails.llmDetails.useCase}</p>
                        <p>Data Source: {selectedProject.requestDetails.llmDetails.dataSource}</p>
                        <p>Languages: {selectedProject.requestDetails.llmDetails.languages}</p>
                        <p>Privacy: {selectedProject.requestDetails.llmDetails.privacyNeeds}</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-sm text-[#9AA3C2]">Assigned manually (no intake form details).</p>
                )}

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#9AA3C2]">
                    Optional Note Before Changing Stage
                  </label>
                  <input
                    type="text"
                    value={statusNote}
                    onChange={(e) => setStatusNote(e.target.value)}
                    placeholder="e.g., Quote uploaded to Payments tab"
                    className={`mt-1.5 w-full ${inputClass}`}
                  />
                </div>

                {selectedProject.milestones && selectedProject.milestones.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#9AA3C2]">
                      Milestones (Click to toggle)
                    </p>
                    {selectedProject.milestones.map((m, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => toggleMilestone(selectedProject, idx)}
                        className="flex min-h-[44px] w-full items-center gap-2.5 rounded-xl border border-white/10 bg-[#030712]/60 px-3 py-2 text-left text-sm text-[#F5F7FF] cursor-pointer"
                      >
                        {m.done ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                        ) : (
                          <Circle className="h-4 w-4 text-[#9AA3C2] shrink-0" />
                        )}
                        <span className={m.done ? "line-through opacity-75" : ""}>{m.title}</span>
                      </button>
                    ))}
                  </div>
                )}
              </GlassCard>

              {/* Right: Messages + Deliverables */}
              <GlassCard hoverEffect={false} className="p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-bold text-[#F5F7FF]">Messages &amp; Deliverables</h3>
                  <label className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-gradient-brand px-4 py-2 text-sm font-semibold text-[#F5F7FF] cursor-pointer">
                    <Upload className="h-4 w-4" />
                    {uploadingFile ? "Uploading..." : "Upload Deliverable"}
                    <input
                      type="file"
                      className="hidden"
                      disabled={uploadingFile}
                      onChange={handleDeliverableUpload}
                    />
                  </label>
                </div>

                <div className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
                  {projectMessages.length === 0 ? (
                    <p className="text-sm text-[#9AA3C2]">No messages in this project yet.</p>
                  ) : (
                    projectMessages.map((m) => (
                      <div
                        key={m.id}
                        className={`rounded-xl p-3 text-sm ${
                          m.senderRole === "admin"
                            ? "ml-8 bg-blue-600/25 border border-blue-400/35"
                            : "mr-8 bg-[#030712] border border-white/12"
                        }`}
                      >
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-cyan-300">
                          {m.senderRole === "admin" ? "NexNikk Admin" : "Client"}
                        </p>
                        <p className="mt-1 text-[#F5F7FF] whitespace-pre-wrap">{m.text}</p>
                        {m.attachmentUrl && (
                          <a
                            href={m.attachmentUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-cyan-300 underline"
                          >
                            <Paperclip className="h-3.5 w-3.5" />
                            {m.attachmentName || "Attachment"}
                          </a>
                        )}
                      </div>
                    ))
                  )}
                </div>

                <form onSubmit={handleAdminReply} className="space-y-2">
                  {replyAttachment && (
                    <p className="text-xs text-cyan-300">
                      Attached: {replyAttachment.name}{" "}
                      <button
                        type="button"
                        onClick={() => setReplyAttachment(null)}
                        className="text-rose-300 underline ml-2 cursor-pointer"
                      >
                        Remove
                      </button>
                    </p>
                  )}
                  <div className="flex gap-2">
                    <label className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-[#030712] text-[#C3C9E0] hover:border-cyan-400 cursor-pointer">
                      <Paperclip className="h-4 w-4" />
                      <input
                        type="file"
                        className="hidden"
                        onChange={(e) => setReplyAttachment(e.target.files?.[0] || null)}
                      />
                    </label>
                    <input
                      type="text"
                      value={adminReply}
                      onChange={(e) => setAdminReply(e.target.value)}
                      placeholder="Reply to client..."
                      className={`flex-1 ${inputClass}`}
                    />
                    <Button type="submit" variant="primary" size="sm" disabled={sendingReply}>
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </form>
              </GlassCard>
            </div>
          )}
        </div>
      )}

      {/* 3. CLIENTS */}
      {tab === "clients" && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {clients.length === 0 ? (
            <GlassCard hoverEffect={false}>
              <p className="text-base text-[#C3C9E0]">No registered users yet.</p>
            </GlassCard>
          ) : (
            clients.map((c) => (
              <GlassCard key={c.id} hoverEffect={false} className="p-5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-bold text-[#F5F7FF]">{c.displayName || "Client"}</p>
                  <span className="rounded-full bg-cyan-500/20 px-2.5 py-0.5 text-xs font-semibold uppercase text-cyan-300">
                    {c.role || "client"}
                  </span>
                </div>
                <p className="text-sm text-[#C3C9E0] break-all">{c.email}</p>
                {c.phone && <p className="text-xs text-[#9AA3C2]">Phone: {c.phone}</p>}
                {c.company && <p className="text-xs text-[#9AA3C2]">Company: {c.company}</p>}
                <p className="text-[11px] text-[#9AA3C2] break-all">UID: {c.id}</p>
                <div className="pt-2 flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    className="flex-1"
                    onClick={() => {
                      setNewClientUid(c.id);
                      setTab("projects_requests");
                    }}
                  >
                    Assign Project
                  </Button>

                  {confirmDeleteClientId === c.id ? (
                    <div className="flex w-full items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={async () => {
                          if (!db) return;
                          try {
                            await deleteDoc(doc(db, "users", c.id));
                            setConfirmDeleteClientId(null);
                          } catch (err) {
                            setFirestoreError(
                              err instanceof Error ? err.message : "Unable to delete client profile."
                            );
                          }
                        }}
                        className="flex-1 min-h-[44px] rounded-xl border border-rose-400/50 bg-rose-500/20 px-3 text-xs font-semibold text-rose-200 hover:bg-rose-500/30 cursor-pointer"
                      >
                        Confirm Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteClientId(null)}
                        className="min-h-[44px] rounded-xl border border-white/15 bg-[#030712] px-3 text-xs font-semibold text-[#C3C9E0] hover:text-[#F5F7FF] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      aria-label={`Delete client ${c.displayName || c.email || c.id}`}
                      onClick={() => setConfirmDeleteClientId(c.id)}
                      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-[#030712] text-rose-300 hover:border-rose-400/50 hover:bg-rose-500/15 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </GlassCard>
            ))
          )}
        </div>
      )}

      {/* 4. PAYMENTS */}
      {tab === "payments" && (
        <AdminPaymentsPanel
          projects={clientProjects}
          payments={payments}
          studioBank={studioBank}
        />
      )}

      {/* 5. REVIEWS */}
      {tab === "reviews" && <AdminReviewsPanel reviews={reviews} />}

      {/* 6. EMAIL LOGS */}
      {tab === "email_logs" && <AdminEmailLogsPanel logs={emailLogs} />}

      {/* 7. SERVICES */}
      {tab === "services" && (
        <GlassCard hoverEffect={false} className="p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-bold text-[#F5F7FF]">Firestore Services Catalog</h2>
            <Button size="sm" variant="primary" onClick={seedServicesToFirestore}>
              Sync Default {servicesData.length} Services
            </Button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((s) => (
              <div key={s.id} className="rounded-xl border border-white/12 bg-[#030712]/65 p-4 text-sm">
                <p className="font-semibold text-[#F5F7FF]">{s.title}</p>
                <p className="text-xs text-cyan-300 mt-1">{s.category}</p>
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      {/* 8. PORTFOLIO */}
      {tab === "portfolio" && (
        <GlassCard hoverEffect={false} className="p-6 space-y-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!db || !newPortfolioTitle.trim()) return;
              const slug = newPortfolioTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-");
              await setDoc(doc(db, "projects", slug), {
                title: newPortfolioTitle.trim(),
                slug,
                category: "Web & Software",
                featured: true,
                createdAt: serverTimestamp(),
              });
              setNewPortfolioTitle("");
            }}
            className="flex flex-col sm:flex-row gap-3"
          >
            <input
              type="text"
              required
              placeholder="New Portfolio Project Title"
              value={newPortfolioTitle}
              onChange={(e) => setNewPortfolioTitle(e.target.value)}
              className={`flex-1 ${inputClass}`}
            />
            <Button type="submit" variant="primary" size="sm">
              <Plus className="h-4 w-4" /> Add Project
            </Button>
          </form>
          <div className="space-y-2">
            {portfolioProjects.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between rounded-xl border border-white/12 bg-[#030712]/65 p-3.5 text-base"
              >
                <span className="text-[#F5F7FF]">{p.title}</span>
                <button
                  type="button"
                  aria-label={`Delete ${p.title}`}
                  onClick={() => db && deleteDoc(doc(db, "projects", p.id))}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-rose-300 hover:bg-rose-500/15 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      {/* 9. BLOG */}
      {tab === "blog" && (
        <GlassCard hoverEffect={false} className="p-6 space-y-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!db || !newBlogTitle.trim()) return;
              const slug = newBlogTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-");
              await setDoc(doc(db, "blogPosts", slug), {
                title: newBlogTitle.trim(),
                slug,
                excerpt: newBlogExcerpt.trim(),
                published: true,
                publishedAt: serverTimestamp(),
              });
              setNewBlogTitle("");
              setNewBlogExcerpt("");
            }}
            className="grid gap-3 sm:grid-cols-3"
          >
            <input
              type="text"
              required
              placeholder="Blog Post Title"
              value={newBlogTitle}
              onChange={(e) => setNewBlogTitle(e.target.value)}
              className={inputClass}
            />
            <input
              type="text"
              required
              placeholder="Short Excerpt"
              value={newBlogExcerpt}
              onChange={(e) => setNewBlogExcerpt(e.target.value)}
              className={inputClass}
            />
            <Button type="submit" variant="primary" size="sm">
              <Plus className="h-4 w-4" /> Publish Post
            </Button>
          </form>
          <div className="space-y-2">
            {blogPosts.map((b) => (
              <div
                key={b.id}
                className="flex items-center justify-between rounded-xl border border-white/12 bg-[#030712]/65 p-3.5 text-base"
              >
                <span className="text-[#F5F7FF]">{b.title}</span>
                <button
                  type="button"
                  aria-label={`Delete ${b.title}`}
                  onClick={() => db && deleteDoc(doc(db, "blogPosts", b.id))}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-rose-300 hover:bg-rose-500/15 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </GlassCard>
      )}
    </div>
  );
}
