"use client";

import React, { useState } from "react";
import { RefreshCw } from "lucide-react";
import { getFirebaseAuth } from "@/lib/firebase/client";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";

export interface EmailLogDoc {
  id: string;
  to: string;
  subject: string;
  type: string;
  status: "sent" | "failed";
  provider?: string;
  attempts?: number;
  lastError?: string;
}

export function AdminEmailLogsPanel({ logs }: { logs: EmailLogDoc[] }) {
  const [retrying, setRetrying] = useState(false);
  const [retryResult, setRetryResult] = useState<string | null>(null);

  const handleRetry = async () => {
    const functionsBase = process.env.NEXT_PUBLIC_FUNCTIONS_URL?.replace(/\/$/, "");
    if (!functionsBase) {
      setRetryResult("Set NEXT_PUBLIC_FUNCTIONS_URL after deploying Cloud Functions to trigger retries.");
      return;
    }

    const auth = getFirebaseAuth();
    const token = await auth?.currentUser?.getIdToken();
    if (!token) return;

    setRetrying(true);
    setRetryResult(null);
    try {
      const res = await fetch(`${functionsBase}/retryFailedEmailsHttp`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Retry failed.");
      setRetryResult(`Retried ${data.retried} failed emails; ${data.succeeded} succeeded.`);
    } catch (err) {
      setRetryResult(err instanceof Error ? err.message : "Unable to trigger retry.");
    } finally {
      setRetrying(false);
    }
  };

  return (
    <div className="space-y-4">
      <GlassCard hoverEffect={false} className="p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-bold text-[#F5F7FF]">Email Delivery &amp; Retry Logs</h2>
          <p className="text-xs text-[#9AA3C2]">
            Failed emails are logged automatically and retried every 15 minutes by Cloud Functions.
          </p>
        </div>
        <Button type="button" size="sm" variant="primary" disabled={retrying} onClick={handleRetry}>
          <RefreshCw className={`h-4 w-4 ${retrying ? "animate-spin" : ""}`} />
          {retrying ? "Retrying..." : "Retry Failed Emails"}
        </Button>
      </GlassCard>

      {retryResult && (
        <GlassCard hoverEffect={false} className="p-4 text-sm text-cyan-200">
          {retryResult}
        </GlassCard>
      )}

      {logs.length === 0 ? (
        <GlassCard hoverEffect={false}>
          <p className="text-base text-[#C3C9E0]">No email delivery logs yet.</p>
        </GlassCard>
      ) : (
        <div className="grid gap-3">
          {logs.map((log) => (
            <GlassCard key={log.id} hoverEffect={false} className="p-4 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold text-[#F5F7FF]">{log.subject}</p>
                <span
                  className={`rounded-full px-3 py-0.5 text-xs font-semibold uppercase ${
                    log.status === "sent"
                      ? "bg-emerald-500/20 text-emerald-300"
                      : "bg-rose-500/20 text-rose-200"
                  }`}
                >
                  {log.status}
                </span>
              </div>
              <p className="text-xs text-[#9AA3C2]">
                To: {log.to} • Type: {log.type} • Provider: {log.provider || "N/A"} • Attempts:{" "}
                {log.attempts || 1}
              </p>
              {log.lastError && (
                <p className="text-xs text-rose-200">Error: {log.lastError}</p>
              )}
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );
}
