"use client";

import React, { useState } from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { CheckCircle2, Cpu, Paperclip, Send, X } from "lucide-react";
import { getFirebaseDb, getFirebaseStorage } from "@/lib/firebase/client";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import type { ProjectAttachment } from "@/types/portal";

const PROJECT_TYPES = [
  "Web Application",
  "Flutter Mobile App",
  "Kotlin Android App",
  "Custom Business Software",
  "AI / LLM Project",
  "UI/UX & Brand Design",
  "Other",
] as const;

const PLATFORM_OPTIONS = ["Web", "iOS", "Android", "Desktop", "API / Cloud"] as const;

export function ProjectRequestForm({
  userId,
  userEmail,
  userName,
  onCreated,
}: {
  userId: string;
  userEmail: string;
  userName: string;
  onCreated: (projectId: string) => void;
}) {
  const [title, setTitle] = useState("");
  const [projectType, setProjectType] = useState<string>("Web Application");
  const [includesLLM, setIncludesLLM] = useState(false);
  const [goals, setGoals] = useState("");
  const [features, setFeatures] = useState("");
  const [targetUsers, setTargetUsers] = useState("");
  const [platforms, setPlatforms] = useState<string[]>(["Web"]);
  const [budget, setBudget] = useState("Starter / Under $1,000");
  const [deadline, setDeadline] = useState("");
  const [referenceLinks, setReferenceLinks] = useState("");
  const [files, setFiles] = useState<File[]>([]);

  // Extra LLM fields
  const [llmUseCase, setLlmUseCase] = useState("");
  const [llmDataSource, setLlmDataSource] = useState("");
  const [llmLanguages, setLlmLanguages] = useState("English");
  const [llmPrivacyNeeds, setLlmPrivacyNeeds] = useState("Standard Cloud LLM (No PII stored)");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successId, setSuccessId] = useState<string | null>(null);

  const showLLMSection = projectType === "AI / LLM Project" || includesLLM;

  const togglePlatform = (p: string) => {
    setPlatforms((prev) =>
      prev.includes(p) ? prev.filter((item) => item !== p) : [...prev, p]
    );
  };

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files || []);
    const valid = picked.filter((f) => f.size <= 15 * 1024 * 1024);
    if (valid.length < picked.length) {
      setError("Some files exceeded the 15 MB limit and were skipped.");
    }
    setFiles((prev) => [...prev, ...valid].slice(0, 5));
    e.target.value = "";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessId(null);

    const db = getFirebaseDb();
    const storage = getFirebaseStorage();
    if (!db) {
      setError("Database is not initialized. Please check Firebase settings.");
      return;
    }

    if (!title.trim() || !goals.trim() || !features.trim()) {
      setError("Please fill in project title, goals, and core features.");
      return;
    }

    if (showLLMSection && (!llmUseCase.trim() || !llmDataSource.trim())) {
      setError("Please complete the LLM use case and data source fields.");
      return;
    }

    setSubmitting(true);
    try {
      const uploadedAttachments: ProjectAttachment[] = [];
      if (files.length > 0 && storage) {
        for (const f of files) {
          const storagePath = `clients/${userId}/requests/${Date.now()}_${f.name}`;
          const storageRef = ref(storage, storagePath);
          await uploadBytes(storageRef, f);
          const url = await getDownloadURL(storageRef);
          uploadedAttachments.push({
            name: f.name,
            url,
            storagePath,
            size: f.size,
          });
        }
      }

      const nowIso = new Date().toISOString();
      const docRef = await addDoc(collection(db, "clientProjects"), {
        clientId: userId,
        clientEmail: userEmail,
        clientName: userName,
        title: title.trim(),
        status: "Submitted",
        progressPercent: 10,
        nextMilestone: "Initial Review & Scoping",
        milestones: [
          { title: "Project request submitted", done: true },
          { title: "NexNikk architecture & quote review", done: false },
          { title: "Design & prototype approval", done: false },
          { title: "Engineering & QA testing", done: false },
          { title: "Final payment & deliverables handover", done: false },
        ],
        history: [
          {
            stage: "Submitted",
            note: `Client submitted new ${projectType} request.`,
            at: nowIso,
            by: userEmail || "Client",
          },
        ],
        requestDetails: {
          projectType,
          goals: goals.trim(),
          features: features.trim(),
          targetUsers: targetUsers.trim(),
          platforms,
          budget,
          deadline: deadline.trim(),
          referenceLinks: referenceLinks.trim(),
          attachments: uploadedAttachments,
          ...(showLLMSection
            ? {
                llmDetails: {
                  useCase: llmUseCase.trim(),
                  dataSource: llmDataSource.trim(),
                  languages: llmLanguages.trim(),
                  privacyNeeds: llmPrivacyNeeds.trim(),
                },
              }
            : {}),
        },
        unreadByClient: 0,
        unreadByAdmin: 1,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setSuccessId(docRef.id);
      setTitle("");
      setGoals("");
      setFeatures("");
      setTargetUsers("");
      setReferenceLinks("");
      setFiles([]);
      setLlmUseCase("");
      setLlmDataSource("");
      onCreated(docRef.id);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save project request. Please verify permissions and try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "mt-1.5 min-h-[44px] w-full rounded-xl border border-white/15 bg-[#030712] px-3.5 py-2.5 text-base text-[#F5F7FF] placeholder:text-[#8E98BC] focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/30";

  return (
    <GlassCard hoverEffect={false} className="p-6 sm:p-8 space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-cyan-300">
          Start a Build
        </p>
        <h2 className="mt-1 text-2xl font-bold text-[#F5F7FF]">
          New Project Request
        </h2>
        <p className="mt-1 text-base text-[#C3C9E0]">
          Tell us what you want to build so NexNikk can prepare a milestone plan and quote.
        </p>
      </div>

      {successId && (
        <div className="rounded-2xl border border-emerald-400/40 bg-emerald-500/15 p-4 flex items-start gap-3 text-emerald-200">
          <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5 text-emerald-300" />
          <div className="text-sm sm:text-base">
            <p className="font-bold">Project Request Saved &amp; Sent!</p>
            <p className="text-emerald-100/90">
              Tracking ID: <code>{successId}</code>. You can follow progress in the Tracker tab.
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#C3C9E0]">
              Project Title *
            </label>
            <input
              type="text"
              required
              maxLength={150}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Customer Support AI Bot"
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#C3C9E0]">
              Project Type *
            </label>
            <select
              value={projectType}
              onChange={(e) => setProjectType(e.target.value)}
              className={inputClass}
            >
              {PROJECT_TYPES.map((t) => (
                <option key={t} value={t} className="bg-[#0B1226] text-[#F5F7FF]">
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        {projectType !== "AI / LLM Project" && (
          <label className="inline-flex min-h-[44px] items-center gap-2.5 text-sm font-medium text-[#C3C9E0] cursor-pointer">
            <input
              type="checkbox"
              checked={includesLLM}
              onChange={(e) => setIncludesLLM(e.target.checked)}
              className="h-4 w-4 rounded accent-cyan-400"
            />
            <span>Includes AI / LLM chatbot or automation features</span>
          </label>
        )}

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#C3C9E0]">
            Business Goals &amp; Problem to Solve *
          </label>
          <textarea
            required
            rows={3}
            value={goals}
            onChange={(e) => setGoals(e.target.value)}
            placeholder="What outcome are you aiming for?"
            className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#030712] px-3.5 py-2.5 text-base text-[#F5F7FF] placeholder:text-[#8E98BC] focus:border-cyan-400 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#C3C9E0]">
            Key Features &amp; Functionality *
          </label>
          <textarea
            required
            rows={3}
            value={features}
            onChange={(e) => setFeatures(e.target.value)}
            placeholder="List main screens, user roles, integrations, or workflows..."
            className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#030712] px-3.5 py-2.5 text-base text-[#F5F7FF] placeholder:text-[#8E98BC] focus:border-cyan-400 focus:outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#C3C9E0]">
              Target Users
            </label>
            <input
              type="text"
              value={targetUsers}
              onChange={(e) => setTargetUsers(e.target.value)}
              placeholder="e.g., Retail customers, internal staff"
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#C3C9E0]">
              Target Platforms
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              {PLATFORM_OPTIONS.map((p) => {
                const active = platforms.includes(p);
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => togglePlatform(p)}
                    className={`min-h-[44px] rounded-xl px-3.5 py-1.5 text-sm font-semibold border transition-colors cursor-pointer ${
                      active
                        ? "bg-gradient-brand border-transparent text-[#F5F7FF]"
                        : "bg-[#030712] border-white/15 text-[#C3C9E0] hover:border-cyan-400/50"
                    }`}
                  >
                    {p}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#C3C9E0]">
              Estimated Budget
            </label>
            <select
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className={inputClass}
            >
              <option className="bg-[#0B1226]">Starter / Under $1,000</option>
              <option className="bg-[#0B1226]">Growth / $1,000 – $3,500</option>
              <option className="bg-[#0B1226]">Scale / $3,500 – $10,000</option>
              <option className="bg-[#0B1226]">Enterprise / $10,000+</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#C3C9E0]">
              Target Deadline
            </label>
            <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#C3C9E0]">
              Reference Links
            </label>
            <input
              type="text"
              value={referenceLinks}
              onChange={(e) => setReferenceLinks(e.target.value)}
              placeholder="Figma, website, or repo URLs"
              className={inputClass}
            />
          </div>
        </div>

        {/* Conditional Extra LLM Project Questions */}
        {showLLMSection && (
          <div className="rounded-2xl border border-cyan-400/35 bg-[#030712]/80 p-5 space-y-4">
            <div className="flex items-center gap-2 text-cyan-300 font-bold text-base">
              <Cpu className="h-5 w-5" />
              LLM &amp; AI Project Specifications
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#C3C9E0]">
                  Primary AI / LLM Use Case *
                </label>
                <input
                  type="text"
                  required={showLLMSection}
                  value={llmUseCase}
                  onChange={(e) => setLlmUseCase(e.target.value)}
                  placeholder="e.g., 24/7 support bot, PDF Q&A, lead triage"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#C3C9E0]">
                  Data Source / Knowledge Base *
                </label>
                <input
                  type="text"
                  required={showLLMSection}
                  value={llmDataSource}
                  onChange={(e) => setLlmDataSource(e.target.value)}
                  placeholder="e.g., Company PDFs, website pages, SQL/Firestore"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#C3C9E0]">
                  Supported Languages
                </label>
                <input
                  type="text"
                  value={llmLanguages}
                  onChange={(e) => setLlmLanguages(e.target.value)}
                  placeholder="e.g., English, Sinhala, Tamil, Multilingual"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#C3C9E0]">
                  Data Privacy &amp; Security Needs
                </label>
                <select
                  value={llmPrivacyNeeds}
                  onChange={(e) => setLlmPrivacyNeeds(e.target.value)}
                  className={inputClass}
                >
                  <option className="bg-[#0B1226]">Standard Cloud LLM (No PII stored)</option>
                  <option className="bg-[#0B1226]">Strict PII Redaction &amp; Audit Logs</option>
                  <option className="bg-[#0B1226]">Private / Isolated VPC Deployment</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Attachments */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#C3C9E0]">
            Attachments (Optional, max 5 files, 15 MB each)
          </label>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <label className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/15 bg-[#030712] px-4 py-2 text-sm font-semibold text-[#F5F7FF] hover:border-cyan-400 cursor-pointer">
              <Paperclip className="h-4 w-4 text-cyan-400" />
              Attach Brief / Mockups
              <input type="file" multiple className="hidden" onChange={handleFilePick} />
            </label>
            {files.map((f, idx) => (
              <span
                key={`${f.name}-${idx}`}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/12 bg-[#030712] px-3 py-1.5 text-xs text-[#C3C9E0]"
              >
                <span className="truncate max-w-[160px]">{f.name}</span>
                <button
                  type="button"
                  aria-label={`Remove ${f.name}`}
                  onClick={() => setFiles((prev) => prev.filter((_, i) => i !== idx))}
                  className="text-rose-300 hover:text-rose-200 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
            ))}
          </div>
        </div>

        {error && (
          <p role="alert" className="rounded-xl border border-rose-400/40 bg-rose-500/15 px-4 py-3 text-sm font-medium text-rose-200">
            {error}
          </p>
        )}

        <Button type="submit" variant="primary" size="lg" disabled={submitting} className="w-full sm:w-auto">
          <Send className="h-4 w-4" />
          {submitting ? "Submitting Request..." : "Submit Project Request"}
        </Button>
      </form>
    </GlassCard>
  );
}
