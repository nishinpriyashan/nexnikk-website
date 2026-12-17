"use client";

import React, { useState } from "react";
import { addDoc, collection, doc, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";
import { CheckCircle2, FileText, Landmark, Plus, XCircle } from "lucide-react";
import { getFirebaseDb } from "@/lib/firebase/client";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import { siteConfig } from "@/config/site";
import type { BankDetails, ClientProject, PaymentInvoice, PaymentPhase } from "@/types/portal";

export function AdminPaymentsPanel({
  projects,
  payments,
  studioBank,
}: {
  projects: ClientProject[];
  payments: PaymentInvoice[];
  studioBank: BankDetails | null;
}) {
  const [bankName, setBankName] = useState(studioBank?.bankName || siteConfig.billing.bankName);
  const [accountHolder, setAccountHolder] = useState(
    studioBank?.accountHolder || siteConfig.billing.accountHolder
  );
  const [accountNumber, setAccountNumber] = useState(
    studioBank?.accountNumber || siteConfig.billing.accountNumber
  );
  const [routingOrSwift, setRoutingOrSwift] = useState(
    studioBank?.routingOrSwift || siteConfig.billing.routingOrSwift
  );
  const [instructions, setInstructions] = useState(
    studioBank?.instructions || siteConfig.billing.instructions
  );
  const [bankSaved, setBankSaved] = useState(false);

  // New invoice state
  const [projectId, setProjectId] = useState(projects[0]?.id || "");
  const [phase, setPhase] = useState<PaymentPhase>("advance");
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [dueDate, setDueDate] = useState("");
  const [notes, setNotes] = useState("");
  const [creating, setCreating] = useState(false);

  // Rejection reason per payment id
  const [rejectReasons, setRejectReasons] = useState<Record<string, string>>({});

  const inputClass =
    "min-h-[44px] w-full rounded-xl border border-white/15 bg-[#030712] px-3.5 py-2 text-base text-[#F5F7FF] placeholder:text-[#8E98BC] focus:border-cyan-400 focus:outline-none";

  const saveBankDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    const db = getFirebaseDb();
    if (!db) return;
    setBankSaved(false);
    await setDoc(doc(db, "settings", "billing"), {
      bankName: bankName.trim(),
      accountHolder: accountHolder.trim(),
      accountNumber: accountNumber.trim(),
      routingOrSwift: routingOrSwift.trim(),
      instructions: instructions.trim(),
      updatedAt: serverTimestamp(),
    });
    setBankSaved(true);
  };

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    const db = getFirebaseDb();
    const targetId = projectId || projects[0]?.id;
    const proj = projects.find((p) => p.id === targetId);
    const numAmount = Number(amount);
    if (!db || !proj || !Number.isFinite(numAmount) || numAmount <= 0) return;

    setCreating(true);
    try {
      await addDoc(collection(db, "payments"), {
        projectId: proj.id,
        projectTitle: proj.title,
        clientId: proj.clientId,
        clientEmail: proj.clientEmail || "",
        clientName: proj.clientName || "Client",
        phase,
        amount: numAmount,
        currency,
        dueDate: dueDate || "Upon receipt",
        notes: notes.trim(),
        bankDetails: {
          bankName: bankName.trim(),
          accountHolder: accountHolder.trim(),
          accountNumber: accountNumber.trim(),
          routingOrSwift: routingOrSwift.trim(),
          instructions: instructions.trim(),
        },
        status: "Unpaid",
        createdAt: serverTimestamp(),
      });

      await addDoc(collection(db, "notifications"), {
        userId: proj.clientId,
        title: `New ${phase === "final" ? "Final" : "Advance"} Invoice`,
        body: `An invoice of ${currency} ${numAmount} for "${proj.title}" is ready in Payments.`,
        type: "quote",
        projectId: proj.id,
        read: false,
        createdAt: serverTimestamp(),
      });

      setAmount("");
      setNotes("");
    } finally {
      setCreating(false);
    }
  };

  const confirmPayment = async (p: PaymentInvoice) => {
    const db = getFirebaseDb();
    if (!db) return;
    await updateDoc(doc(db, "payments", p.id), {
      status: "Confirmed",
      rejectionReason: "",
      confirmedAt: new Date().toISOString(),
    });
  };

  const rejectPayment = async (p: PaymentInvoice) => {
    const db = getFirebaseDb();
    const reason = (rejectReasons[p.id] || "").trim();
    if (!db || !reason) return;
    await updateDoc(doc(db, "payments", p.id), {
      status: "Rejected",
      rejectionReason: reason,
    });
  };

  return (
    <div className="space-y-6">
      {/* Bank Settings */}
      <GlassCard hoverEffect={false} className="p-6 space-y-4">
        <div className="flex items-center gap-2 font-bold text-[#F5F7FF]">
          <Landmark className="h-5 w-5 text-cyan-400" />
          NexNikk Bank Details (Shown on Client Invoices)
        </div>
        <form onSubmit={saveBankDetails} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input
            type="text"
            placeholder="Bank Name"
            value={bankName}
            onChange={(e) => setBankName(e.target.value)}
            className={inputClass}
          />
          <input
            type="text"
            placeholder="Account Holder"
            value={accountHolder}
            onChange={(e) => setAccountHolder(e.target.value)}
            className={inputClass}
          />
          <input
            type="text"
            placeholder="Account Number"
            value={accountNumber}
            onChange={(e) => setAccountNumber(e.target.value)}
            className={inputClass}
          />
          <input
            type="text"
            placeholder="SWIFT / IFSC / Branch"
            value={routingOrSwift}
            onChange={(e) => setRoutingOrSwift(e.target.value)}
            className={inputClass}
          />
          <input
            type="text"
            placeholder="Transfer instructions"
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            className={`sm:col-span-2 lg:col-span-3 ${inputClass}`}
          />
          <Button type="submit" variant="secondary" size="sm">
            Save Bank Details
          </Button>
        </form>
        {bankSaved && <p className="text-sm text-emerald-300">Bank details saved to Firestore.</p>}
      </GlassCard>

      {/* Send Quote / Invoice */}
      <GlassCard hoverEffect={false} className="p-6 space-y-4">
        <h2 className="font-bold text-[#F5F7FF]">Send Quote / Payment Invoice</h2>
        {projects.length === 0 ? (
          <p className="text-sm text-[#9AA3C2]">Create or receive a client project first.</p>
        ) : (
          <form onSubmit={handleCreateInvoice} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <select
              value={projectId || projects[0]?.id || ""}
              onChange={(e) => setProjectId(e.target.value)}
              className={inputClass}
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id} className="bg-[#0B1226]">
                  {p.title}
                </option>
              ))}
            </select>
            <select
              value={phase}
              onChange={(e) => setPhase(e.target.value as PaymentPhase)}
              className={inputClass}
            >
              <option value="advance" className="bg-[#0B1226]">Advance Payment</option>
              <option value="final" className="bg-[#0B1226]">Final Payment</option>
            </select>
            <div className="flex gap-2">
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="min-h-[44px] w-24 rounded-xl border border-white/15 bg-[#030712] px-2.5 text-sm text-[#F5F7FF]"
              >
                <option className="bg-[#0B1226]">USD</option>
                <option className="bg-[#0B1226]">LKR</option>
                <option className="bg-[#0B1226]">INR</option>
                <option className="bg-[#0B1226]">EUR</option>
              </select>
              <input
                type="number"
                min="1"
                step="0.01"
                required
                placeholder="Amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className={inputClass}
              />
            </div>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className={inputClass}
            />
            <Button type="submit" variant="primary" size="sm" disabled={creating}>
              <Plus className="h-4 w-4" /> {creating ? "Sending..." : "Send Invoice"}
            </Button>
            <input
              type="text"
              placeholder="Optional invoice notes / breakdown"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className={`sm:col-span-2 lg:col-span-5 ${inputClass}`}
            />
          </form>
        )}
      </GlassCard>

      {/* Payment Verification List */}
      <div className="grid gap-4">
        {payments.length === 0 ? (
          <GlassCard hoverEffect={false}>
            <p className="text-base text-[#C3C9E0]">No invoices created yet.</p>
          </GlassCard>
        ) : (
          payments.map((p) => (
            <GlassCard key={p.id} hoverEffect={false} className="p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="rounded-md bg-violet-500/20 px-2.5 py-0.5 text-xs font-semibold uppercase text-violet-300">
                    {p.phase === "final" ? "Final" : "Advance"}
                  </span>
                  <h3 className="mt-1 font-bold text-[#F5F7FF]">
                    {p.projectTitle} — {p.currency} {p.amount}
                  </h3>
                  <p className="text-xs text-[#9AA3C2]">
                    Client: {p.clientName || p.clientEmail} • Due: {p.dueDate}
                  </p>
                </div>
                <span className="rounded-full bg-cyan-500/20 px-3 py-1 text-xs font-semibold text-cyan-300">
                  {p.status}
                </span>
              </div>

              {p.receiptUrl && (
                <a
                  href={p.receiptUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-cyan-300 underline"
                >
                  <FileText className="h-4 w-4" /> View PDF Receipt ({p.receiptName || "receipt.pdf"})
                </a>
              )}

              {p.status !== "Confirmed" && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <Button
                    type="button"
                    size="sm"
                    variant="primary"
                    onClick={() => confirmPayment(p)}
                  >
                    <CheckCircle2 className="h-4 w-4" /> Confirm Payment
                  </Button>
                  <input
                    type="text"
                    placeholder="Rejection reason (required to reject)"
                    value={rejectReasons[p.id] || ""}
                    onChange={(e) =>
                      setRejectReasons((prev) => ({ ...prev, [p.id]: e.target.value }))
                    }
                    className="min-h-[44px] flex-1 min-w-[200px] rounded-xl border border-white/15 bg-[#030712] px-3 py-1.5 text-sm text-[#F5F7FF] placeholder:text-[#8E98BC]"
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={!(rejectReasons[p.id] || "").trim()}
                    onClick={() => rejectPayment(p)}
                  >
                    <XCircle className="h-4 w-4 text-rose-300" /> Reject
                  </Button>
                </div>
              )}
            </GlassCard>
          ))
        )}
      </div>
    </div>
  );
}
