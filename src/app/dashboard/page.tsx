"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  addDoc,
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import {
  Bell,
  Check,
  CheckCircle2,
  CreditCard,
  FileCheck2,
  FileText,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Paperclip,
  PlusCircle,
  Send,
  Star,
  Upload,
  User,
} from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { getFirebaseDb, getFirebaseStorage } from "@/lib/firebase/client";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import { ProjectRequestForm } from "@/components/dashboard/ProjectRequestForm";
import { ProjectProgressTracker } from "@/components/dashboard/ProjectProgressTracker";
import { ClientPaymentsPanel } from "@/components/dashboard/ClientPaymentsPanel";
import { ClientReviewsPanel } from "@/components/dashboard/ClientReviewsPanel";
import type {
  BankDetails,
  ClientProject,
  ClientReview,
  PaymentInvoice,
  PortalNotification,
  ProjectFile,
  ProjectMessage,
} from "@/types/portal";

type DashboardTab =
  | "overview"
  | "new_request"
  | "tracker"
  | "messages"
  | "files"
  | "payments"
  | "reviews"
  | "notifications"
  | "profile";

export default function ClientDashboardPage() {
  const router = useRouter();
  const { user, role, loading, signOut } = useAuth();

  const [tab, setTab] = useState<DashboardTab>("overview");
  const [projects, setProjects] = useState<ClientProject[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ProjectMessage[]>([]);
  const [files, setFiles] = useState<ProjectFile[]>([]);
  const [payments, setPayments] = useState<PaymentInvoice[]>([]);
  const [reviews, setReviews] = useState<ClientReview[]>([]);
  const [studioBank, setStudioBank] = useState<BankDetails | null>(null);
  const [notifications, setNotifications] = useState<PortalNotification[]>([]);
  const [portalError, setPortalError] = useState<string | null>(null);

  // Messages & attachments
  const [newMsg, setNewMsg] = useState("");
  const [msgAttachment, setMsgAttachment] = useState<File | null>(null);
  const [sendingMsg, setSendingMsg] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Profile form
  const [profileName, setProfileName] = useState("");
  const [profilePhone, setProfilePhone] = useState("");
  const [profileCompany, setProfileCompany] = useState("");
  const [profileSaved, setProfileSaved] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    } else if (!loading && role === "admin") {
      router.replace("/admin");
    }
  }, [loading, user, role, router]);

  // Load profile
  useEffect(() => {
    const db = getFirebaseDb();
    if (!db || !user) return;
    getDoc(doc(db, "users", user.uid))
      .then((snap) => {
        if (snap.exists()) {
          const d = snap.data();
          setProfileName(String(d.displayName || user.displayName || ""));
          setProfilePhone(String(d.phone || ""));
          setProfileCompany(String(d.company || ""));
        }
      })
      .catch(() => {});
  }, [user]);

  // Subscribe to client's projects & notifications
  useEffect(() => {
    const db = getFirebaseDb();
    if (!db || !user) return;

    const q = query(
      collection(db, "clientProjects"),
      where("clientId", "==", user.uid)
    );
    const unsubProjects = onSnapshot(
      q,
      (snap) => {
        setPortalError(null);
        const list: ClientProject[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ClientProject, "id">),
        }));
        setProjects(list);
        if (list.length > 0 && !selectedId) {
          setSelectedId(list[0].id);
        }
      },
      (err) => {
        setPortalError(err.message || "Unable to load your projects.");
      }
    );

    const notifQ = query(
      collection(db, "notifications"),
      where("userId", "==", user.uid)
    );
    const unsubNotifs = onSnapshot(
      notifQ,
      (snap) => {
        const list: PortalNotification[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<PortalNotification, "id">),
        }));
        setNotifications(list);
      },
      () => {}
    );

    const payQ = query(
      collection(db, "payments"),
      where("clientId", "==", user.uid)
    );
    const unsubPayments = onSnapshot(
      payQ,
      (snap) => {
        setPayments(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<PaymentInvoice, "id">),
          }))
        );
      },
      () => {}
    );

    const unsubBank = onSnapshot(
      doc(db, "settings", "billing"),
      (snap) => {
        if (snap.exists()) {
          setStudioBank(snap.data() as BankDetails);
        }
      },
      () => {}
    );

    const revQ = query(
      collection(db, "reviews"),
      where("clientId", "==", user.uid)
    );
    const unsubReviews = onSnapshot(
      revQ,
      (snap) => {
        setReviews(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<ClientReview, "id">),
          }))
        );
      },
      () => {}
    );

    return () => {
      unsubProjects();
      unsubNotifs();
      unsubPayments();
      unsubBank();
      unsubReviews();
    };
  }, [user, selectedId]);

  // Subscribe to selected project's messages & files
  useEffect(() => {
    const db = getFirebaseDb();
    if (!db || !selectedId) return;

    const msgQ = query(
      collection(db, "clientProjects", selectedId, "messages"),
      orderBy("createdAt", "asc")
    );
    const unsubMsg = onSnapshot(msgQ, (snap) => {
      setMessages(
        snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ProjectMessage, "id">),
        }))
      );
    });

    const fileQ = query(
      collection(db, "clientProjects", selectedId, "files"),
      orderBy("createdAt", "desc")
    );
    const unsubFile = onSnapshot(fileQ, (snap) => {
      setFiles(
        snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ProjectFile, "id">),
        }))
      );
    });

    return () => {
      unsubMsg();
      unsubFile();
    };
  }, [selectedId]);

  // Clear unreadByClient when viewing Messages tab for the selected project
  useEffect(() => {
    const db = getFirebaseDb();
    const active = projects.find((p) => p.id === selectedId);
    if (!db || tab !== "messages" || !active || !active.unreadByClient) return;
    updateDoc(doc(db, "clientProjects", active.id), { unreadByClient: 0 }).catch(() => {});
  }, [tab, selectedId, projects]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const db = getFirebaseDb();
    const storage = getFirebaseStorage();
    if (!db || !user || !selectedId) return;
    if (!newMsg.trim() && !msgAttachment) return;

    setSendingMsg(true);
    setPortalError(null);
    try {
      let attachmentUrl = "";
      let attachmentName = "";
      let attachmentType = "";

      if (msgAttachment && storage) {
        const storagePath = `clients/${user.uid}/${selectedId}/messages/${Date.now()}_${msgAttachment.name}`;
        const storageRef = ref(storage, storagePath);
        await uploadBytes(storageRef, msgAttachment);
        attachmentUrl = await getDownloadURL(storageRef);
        attachmentName = msgAttachment.name;
        attachmentType = msgAttachment.type || "application/octet-stream";
      }

      await addDoc(collection(db, "clientProjects", selectedId, "messages"), {
        senderId: user.uid,
        senderRole: "client",
        text: newMsg.trim() || `Attached file: ${attachmentName}`,
        ...(attachmentUrl ? { attachmentUrl, attachmentName, attachmentType } : {}),
        createdAt: serverTimestamp(),
      });

      const active = projects.find((p) => p.id === selectedId);
      await updateDoc(doc(db, "clientProjects", selectedId), {
        unreadByAdmin: (active?.unreadByAdmin || 0) + 1,
      });

      setNewMsg("");
      setMsgAttachment(null);
    } catch (err) {
      setPortalError(err instanceof Error ? err.message : "Failed to send message.");
    } finally {
      setSendingMsg(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const db = getFirebaseDb();
    const storage = getFirebaseStorage();
    if (!file || !db || !storage || !user || !selectedId) return;

    setUploading(true);
    setPortalError(null);
    try {
      const storagePath = `clients/${user.uid}/${selectedId}/${Date.now()}_${file.name}`;
      const storageRef = ref(storage, storagePath);
      await uploadBytes(storageRef, file);
      const downloadUrl = await getDownloadURL(storageRef);

      await addDoc(collection(db, "clientProjects", selectedId, "files"), {
        name: file.name,
        storagePath,
        downloadUrl,
        size: file.size,
        category: "client_upload",
        uploadedBy: user.uid,
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      setPortalError(err instanceof Error ? err.message : "File upload failed.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const db = getFirebaseDb();
    if (!db || !user) return;
    setProfileSaved(false);
    await updateDoc(doc(db, "users", user.uid), {
      displayName: profileName.trim(),
      phone: profilePhone.trim(),
      company: profileCompany.trim(),
    });
    setProfileSaved(true);
  };

  const markNotificationRead = async (notifId: string) => {
    const db = getFirebaseDb();
    if (!db) return;
    await updateDoc(doc(db, "notifications", notifId), { read: true });
  };

  if (loading || !user) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-24 text-center text-base text-[#C3C9E0]">
        Loading your workspace...
      </div>
    );
  }

  const activeProject = projects.find((p) => p.id === selectedId) || null;
  const totalUnreadMessages = projects.reduce((sum, p) => sum + (p.unreadByClient || 0), 0);
  const unreadNotifsCount = notifications.filter((n) => !n.read).length;
  const unpaidCount = payments.filter((p) => p.status === "Unpaid" || p.status === "Rejected").length;
  const deliverables = files.filter((f) => f.category === "deliverable");
  const clientFiles = files.filter((f) => f.category !== "deliverable");

  const tabs: Array<{
    key: DashboardTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }> = [
    { key: "overview", label: "Overview", icon: LayoutDashboard },
    { key: "new_request", label: "New Request", icon: PlusCircle },
    { key: "tracker", label: "Tracker", icon: FolderKanban },
    { key: "messages", label: "Messages", icon: MessageSquare, badge: totalUnreadMessages },
    { key: "files", label: "Files", icon: FileText },
    { key: "payments", label: "Payments", icon: CreditCard, badge: unpaidCount },
    { key: "reviews", label: "Reviews", icon: Star },
    { key: "notifications", label: "Alerts", icon: Bell, badge: unreadNotifsCount },
    { key: "profile", label: "Profile", icon: User },
  ];

  const inputClass =
    "mt-1.5 min-h-[44px] w-full rounded-xl border border-white/15 bg-[#030712] px-3.5 py-2.5 text-base text-[#F5F7FF] placeholder:text-[#8E98BC] focus:border-cyan-400 focus:outline-none";

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-cyan-300">
            NexNikk Client Portal
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F7FF]">
            Welcome, {profileName || user.displayName || user.email}
          </h1>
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

      {portalError && (
        <GlassCard hoverEffect={false} className="p-4 border-rose-400/40 bg-rose-500/15 text-sm text-rose-200">
          {portalError}
        </GlassCard>
      )}

      {/* Mobile-friendly scrollable tab bar */}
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
            <t.icon className="h-4 w-4" />
            <span>{t.label}</span>
            {Boolean(t.badge && t.badge > 0) && (
              <span className="rounded-full bg-cyan-400 px-2 py-0.5 text-[11px] font-bold text-[#030712]">
                {t.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Project switcher bar when multiple projects exist */}
      {projects.length > 0 && (tab === "tracker" || tab === "messages" || tab === "files") && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#9AA3C2]">
            Selected Project:
          </span>
          {projects.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelectedId(p.id)}
              className={`min-h-[44px] rounded-xl px-3.5 py-1.5 text-sm font-semibold border cursor-pointer ${
                p.id === selectedId
                  ? "border-cyan-400 bg-cyan-500/15 text-[#F5F7FF]"
                  : "border-white/12 bg-[#0B1226] text-[#C3C9E0]"
              }`}
            >
              {p.title}
              {Boolean(p.unreadByClient && p.unreadByClient > 0) && (
                <span className="ml-2 rounded-full bg-cyan-400 px-1.5 py-0.5 text-[10px] font-bold text-[#030712]">
                  {p.unreadByClient}
                </span>
              )}
            </button>
          ))}
        </div>
      )}

      {/* OVERVIEW TAB */}
      {tab === "overview" && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <GlassCard hoverEffect={false} className="p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#9AA3C2]">
                Total Projects
              </p>
              <p className="mt-2 text-3xl font-bold text-[#F5F7FF]">{projects.length}</p>
            </GlassCard>
            <GlassCard hoverEffect={false} className="p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#9AA3C2]">
                Completed
              </p>
              <p className="mt-2 text-3xl font-bold text-emerald-300">
                {projects.filter((p) => p.status === "Completed").length}
              </p>
            </GlassCard>
            <GlassCard hoverEffect={false} className="p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#9AA3C2]">
                Unread Messages
              </p>
              <p className="mt-2 text-3xl font-bold text-cyan-300">{totalUnreadMessages}</p>
            </GlassCard>
            <GlassCard hoverEffect={false} className="p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#9AA3C2]">
                Notifications
              </p>
              <p className="mt-2 text-3xl font-bold text-violet-300">{unreadNotifsCount}</p>
            </GlassCard>
          </div>

          {projects.length === 0 ? (
            <GlassCard hoverEffect={false} className="p-8 text-center space-y-4">
              <FolderKanban className="mx-auto h-10 w-10 text-cyan-400" />
              <h2 className="text-xl font-bold text-[#F5F7FF]">Start Your First Project</h2>
              <p className="mx-auto max-w-md text-base text-[#C3C9E0]">
                Submit a new Web, Flutter, Kotlin, Custom Software, or AI/LLM project request and
                track every milestone right here.
              </p>
              <Button variant="primary" size="md" onClick={() => setTab("new_request")}>
                <PlusCircle className="h-4 w-4" /> Submit Project Request
              </Button>
            </GlassCard>
          ) : (
            activeProject && <ProjectProgressTracker project={activeProject} />
          )}
        </div>
      )}

      {/* NEW REQUEST TAB */}
      {tab === "new_request" && (
        <ProjectRequestForm
          userId={user.uid}
          userEmail={user.email || ""}
          userName={profileName || user.displayName || user.email || "Client"}
          onCreated={(newId) => {
            setSelectedId(newId);
            setTab("tracker");
          }}
        />
      )}

      {/* TRACKER TAB */}
      {tab === "tracker" && (
        activeProject ? (
          <ProjectProgressTracker project={activeProject} />
        ) : (
          <GlassCard hoverEffect={false} className="p-8 text-center space-y-3">
            <p className="text-base text-[#C3C9E0]">No project selected yet.</p>
            <Button variant="primary" size="sm" onClick={() => setTab("new_request")}>
              Create Project Request
            </Button>
          </GlassCard>
        )
      )}

      {/* MESSAGES TAB */}
      {tab === "messages" && (
        activeProject ? (
          <GlassCard hoverEffect={false} className="p-6 space-y-4">
            <div className="flex items-center gap-2 text-[#F5F7FF] font-bold">
              <MessageSquare className="h-5 w-5 text-cyan-400" />
              Project Messages — {activeProject.title}
            </div>
            <div className="max-h-96 space-y-3 overflow-y-auto pr-1">
              {messages.length === 0 ? (
                <p className="text-sm text-[#9AA3C2]">No messages yet. Say hello to NexNikk!</p>
              ) : (
                messages.map((m) => (
                  <div
                    key={m.id}
                    className={`rounded-xl p-3.5 text-base ${
                      m.senderRole === "client"
                        ? "ml-6 bg-blue-600/25 border border-blue-400/35"
                        : "mr-6 bg-[#030712] border border-white/12"
                    }`}
                  >
                    <p className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
                      {m.senderRole === "admin" ? "NexNikk Team" : "You"}
                    </p>
                    <p className="mt-1 text-[#F5F7FF] whitespace-pre-wrap">{m.text}</p>
                    {m.attachmentUrl && (
                      <a
                        href={m.attachmentUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 underline"
                      >
                        <Paperclip className="h-3.5 w-3.5" />
                        {m.attachmentName || "View attachment"}
                      </a>
                    )}
                  </div>
                ))
              )}
            </div>

            <form onSubmit={sendMessage} className="space-y-2.5">
              {msgAttachment && (
                <div className="flex items-center gap-2 text-xs text-cyan-300">
                  <Paperclip className="h-3.5 w-3.5" />
                  <span>{msgAttachment.name}</span>
                  <button
                    type="button"
                    onClick={() => setMsgAttachment(null)}
                    className="text-rose-300 underline cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              )}
              <div className="flex flex-wrap sm:flex-nowrap gap-2">
                <label className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-[#030712] text-[#C3C9E0] hover:border-cyan-400 cursor-pointer">
                  <Paperclip className="h-4 w-4" />
                  <input
                    type="file"
                    className="hidden"
                    onChange={(e) => setMsgAttachment(e.target.files?.[0] || null)}
                  />
                </label>
                <input
                  type="text"
                  value={newMsg}
                  onChange={(e) => setNewMsg(e.target.value)}
                  placeholder="Write a message to NexNikk..."
                  className="min-h-[44px] flex-1 rounded-xl border border-white/15 bg-[#030712] px-4 py-2 text-base text-[#F5F7FF] placeholder:text-[#8E98BC] focus:border-cyan-400 focus:outline-none"
                />
                <Button type="submit" variant="primary" size="sm" disabled={sendingMsg}>
                  <Send className="h-4 w-4" /> {sendingMsg ? "Sending..." : "Send"}
                </Button>
              </div>
            </form>
          </GlassCard>
        ) : (
          <GlassCard hoverEffect={false} className="p-8 text-center text-base text-[#C3C9E0]">
            Create or select a project to view messages.
          </GlassCard>
        )
      )}

      {/* FILES & DELIVERABLES TAB */}
      {tab === "files" && (
        activeProject ? (
          <div className="grid gap-6 md:grid-cols-2">
            {/* Final Deliverables */}
            <GlassCard hoverEffect={false} className="p-6 space-y-4">
              <div className="flex items-center gap-2 font-bold text-[#F5F7FF]">
                <FileCheck2 className="h-5 w-5 text-emerald-400" />
                Final Deliverables
              </div>
              {deliverables.length === 0 ? (
                <p className="text-sm text-[#9AA3C2]">
                  Final deliverables uploaded by NexNikk will appear here.
                </p>
              ) : (
                <ul className="divide-y divide-white/10">
                  {deliverables.map((f) => (
                    <li key={f.id} className="flex items-center justify-between py-2.5 text-base gap-3">
                      <span className="truncate text-[#F5F7FF]">{f.name}</span>
                      {f.downloadUrl && (
                        <a
                          href={f.downloadUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[44px] items-center text-sm font-semibold text-emerald-300 hover:underline shrink-0"
                        >
                          Download
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </GlassCard>

            {/* Client Files */}
            <GlassCard hoverEffect={false} className="p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 font-bold text-[#F5F7FF]">
                  <FileText className="h-5 w-5 text-violet-400" />
                  Your Project Files
                </div>
                <label className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-gradient-brand px-4 py-2 text-sm font-semibold text-[#F5F7FF] cursor-pointer">
                  <Upload className="h-4 w-4" />
                  {uploading ? "Uploading..." : "Upload File"}
                  <input
                    type="file"
                    className="hidden"
                    disabled={uploading}
                    onChange={handleFileUpload}
                  />
                </label>
              </div>
              {clientFiles.length === 0 ? (
                <p className="text-sm text-[#9AA3C2]">No files uploaded yet.</p>
              ) : (
                <ul className="divide-y divide-white/10">
                  {clientFiles.map((f) => (
                    <li key={f.id} className="flex items-center justify-between py-2.5 text-base gap-3">
                      <span className="truncate text-[#F5F7FF]">{f.name}</span>
                      {f.downloadUrl && (
                        <a
                          href={f.downloadUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[44px] items-center text-sm font-semibold text-cyan-300 hover:underline shrink-0"
                        >
                          Download
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </GlassCard>
          </div>
        ) : (
          <GlassCard hoverEffect={false} className="p-8 text-center text-base text-[#C3C9E0]">
            Select or submit a project to manage files.
          </GlassCard>
        )
      )}

      {/* NOTIFICATIONS TAB */}
      {tab === "notifications" && (
        <GlassCard hoverEffect={false} className="p-6 space-y-4">
          <h2 className="text-xl font-bold text-[#F5F7FF]">Notifications</h2>
          {notifications.length === 0 ? (
            <p className="text-base text-[#9AA3C2]">You are all caught up.</p>
          ) : (
            <div className="space-y-3">
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 ${
                    n.read
                      ? "border-white/10 bg-[#030712]/50 text-[#9AA3C2]"
                      : "border-cyan-400/40 bg-cyan-500/10 text-[#F5F7FF]"
                  }`}
                >
                  <div>
                    <p className="font-semibold">{n.title}</p>
                    <p className="text-sm text-[#C3C9E0]">{n.body}</p>
                  </div>
                  {!n.read && (
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={() => markNotificationRead(n.id)}
                    >
                      <Check className="h-4 w-4" /> Mark Read
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </GlassCard>
      )}

      {/* PAYMENTS TAB */}
      {tab === "payments" && (
        <ClientPaymentsPanel
          userId={user.uid}
          invoices={payments}
          studioBank={studioBank}
        />
      )}

      {/* REVIEWS TAB */}
      {tab === "reviews" && (
        <ClientReviewsPanel
          userId={user.uid}
          userName={profileName || user.displayName || user.email || "Verified Client"}
          projects={projects}
          reviews={reviews}
        />
      )}

      {/* PROFILE TAB */}
      {tab === "profile" && (
        <GlassCard hoverEffect={false} className="p-6 sm:p-8 max-w-2xl space-y-5">
          <h2 className="text-xl font-bold text-[#F5F7FF]">Client Profile</h2>
          <form onSubmit={saveProfile} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#C3C9E0]">
                Email (Account Login)
              </label>
              <input
                type="email"
                disabled
                value={user.email || ""}
                className={`${inputClass} opacity-65 cursor-not-allowed`}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#C3C9E0]">
                Full Name
              </label>
              <input
                type="text"
                required
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                className={inputClass}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#C3C9E0]">
                  Phone / WhatsApp
                </label>
                <input
                  type="tel"
                  value={profilePhone}
                  onChange={(e) => setProfilePhone(e.target.value)}
                  placeholder="+94 / +91 ..."
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#C3C9E0]">
                  Company / Brand
                </label>
                <input
                  type="text"
                  value={profileCompany}
                  onChange={(e) => setProfileCompany(e.target.value)}
                  placeholder="Optional"
                  className={inputClass}
                />
              </div>
            </div>
            {profileSaved && (
              <p className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-300">
                <CheckCircle2 className="h-4 w-4" /> Profile saved!
              </p>
            )}
            <div>
              <Button type="submit" variant="primary" size="md">
                Save Profile
              </Button>
            </div>
          </form>
        </GlassCard>
      )}
    </div>
  );
}
