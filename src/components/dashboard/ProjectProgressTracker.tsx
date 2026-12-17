"use client";

import React from "react";
import { CheckCircle2, Clock, Circle } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { PROJECT_STAGES, type ClientProject } from "@/types/portal";

export function ProjectProgressTracker({ project }: { project: ClientProject }) {
  const currentIdx = PROJECT_STAGES.indexOf(project.status);
  const effectiveIdx = currentIdx >= 0 ? currentIdx : 0;

  return (
    <GlassCard hoverEffect={false} className="p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-cyan-300">
            8-Stage Delivery Tracker
          </p>
          <h3 className="text-xl font-bold text-[#F5F7FF]">{project.title}</h3>
        </div>
        <div className="text-right">
          <span className="inline-flex rounded-full bg-cyan-500/20 px-3 py-1 text-xs font-semibold text-cyan-300">
            {project.status}
          </span>
          <p className="mt-1 text-sm font-bold text-[#F5F7FF]">
            {project.progressPercent || 0}% Complete
          </p>
        </div>
      </div>

      {/* Overall progress bar */}
      <div className="h-2.5 w-full rounded-full bg-[#030712] overflow-hidden border border-white/10">
        <div
          className="h-full bg-gradient-brand transition-all duration-500"
          style={{ width: `${Math.min(100, Math.max(0, project.progressPercent || 0))}%` }}
        />
      </div>

      {/* 8-stage stepper */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {PROJECT_STAGES.map((stage, idx) => {
          const done = idx < effectiveIdx || (idx === effectiveIdx && project.status === "Completed");
          const active = idx === effectiveIdx && project.status !== "Completed";
          return (
            <div
              key={stage}
              className={`rounded-xl border p-3 text-xs transition-colors ${
                done
                  ? "border-emerald-400/40 bg-emerald-500/10 text-emerald-200"
                  : active
                    ? "border-cyan-400/60 bg-cyan-500/15 text-[#F5F7FF]"
                    : "border-white/10 bg-[#030712]/60 text-[#9AA3C2]"
              }`}
            >
              <div className="flex items-center gap-1.5 font-semibold">
                {done ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                ) : active ? (
                  <Clock className="h-3.5 w-3.5 text-cyan-300 shrink-0" />
                ) : (
                  <Circle className="h-3.5 w-3.5 text-[#9AA3C2] shrink-0" />
                )}
                <span className="truncate">{stage}</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Milestones */}
        <div className="rounded-2xl border border-white/10 bg-[#030712]/60 p-4 space-y-3">
          <h4 className="text-sm font-bold uppercase tracking-wider text-[#F5F7FF]">
            Milestones
          </h4>
          {project.milestones && project.milestones.length > 0 ? (
            <ul className="space-y-2.5">
              {project.milestones.map((m, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-[#C3C9E0]">
                  {m.done ? (
                    <CheckCircle2 className="h-4 w-4 mt-0.5 text-emerald-400 shrink-0" />
                  ) : (
                    <Circle className="h-4 w-4 mt-0.5 text-[#9AA3C2] shrink-0" />
                  )}
                  <span className={m.done ? "line-through opacity-75" : ""}>
                    {m.title}
                    {m.dueDate ? ` (${m.dueDate})` : ""}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-[#9AA3C2]">
              Next milestone: {project.nextMilestone || "Scoping"}
            </p>
          )}
        </div>

        {/* Update History */}
        <div className="rounded-2xl border border-white/10 bg-[#030712]/60 p-4 space-y-3">
          <h4 className="text-sm font-bold uppercase tracking-wider text-[#F5F7FF]">
            Update History
          </h4>
          {project.history && project.history.length > 0 ? (
            <ul className="max-h-48 space-y-2.5 overflow-y-auto pr-1">
              {project.history
                .slice()
                .reverse()
                .map((h, i) => (
                  <li key={i} className="border-l-2 border-cyan-400/50 pl-3 text-xs space-y-0.5">
                    <p className="font-semibold text-cyan-300">
                      {h.stage} • {new Date(h.at).toLocaleDateString()}
                    </p>
                    <p className="text-[#C3C9E0]">{h.note}</p>
                  </li>
                ))}
            </ul>
          ) : (
            <p className="text-sm text-[#9AA3C2]">No timeline updates logged yet.</p>
          )}
        </div>
      </div>
    </GlassCard>
  );
}
