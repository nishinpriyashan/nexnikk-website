"use client";

import React, { useState } from "react";
import { doc, updateDoc } from "firebase/firestore";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import {
  AlertCircle,
  Banknote,
  CheckCircle2,
  Clock,
  FileText,
  Landmark,
  Upload,
  XCircle,
} from "lucide-react";
import { getFirebaseDb, getFirebaseStorage } from "@/lib/firebase/client";
import { GlassCard } from "@/components/ui/GlassCard";
import type { BankDetails, PaymentInvoice } from "@/types/portal";

const MAX_PDF_BYTES = 10 * 1024 * 1024; // 10 MB

function buildReceiptPath(userId: string, projectId: string, fileName: string): string {
  return `clients/${userId}/${projectId}/receipts/${Date.now()}_${fileName}`;
}

async function validatePdfFile(file: File): Promise<string | null> {
  if (!file.name.toLowerCase().endsWith(".pdf")) {
    return "File must have a .pdf extension.";
  }
  if (file.type !== "application/pdf") {
    return "Only PDF files (application/pdf) are accepted.";
  }
  if (file.size <= 0 || file.size > MAX_PDF_BYTES) {
    return "PDF receipt must be smaller than 10 MB.";
  }
  try {
    const header = await file.slice(0, 5).text();
    if (!header.startsWith("%PDF-")) {
      return "Invalid PDF file signature. Please upload a genuine PDF receipt.";
    }
  } catch {
    return "Could not read file header.";
  }
  return null;
}

export function ClientPaymentsPanel({
  userId,
  invoices,
  studioBank,
}: {
  userId: string;
  invoices: PaymentInvoice[];
  studioBank?: BankDetails | null;
}) {
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const bank = studioBank || invoices.find((i) => i.bankDetails)?.bankDetails || null;

  const handleUploadReceipt = async (
    invoice: PaymentInvoice,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setError(null);
    setNotice(null);

    const validationErr = await validatePdfFile(file);
    if (validationErr) {
      setError(validationErr);
      return;
    }

    const db = getFirebaseDb();
    const storage = getFirebaseStorage();
    if (!db || !storage) {
      setError("Firebase Storage or Firestore is not configured.");
      return;
    }

    setUploadingId(invoice.id);
    try {
      const storagePath = buildReceiptPath(userId, invoice.projectId, file.name);
      const storageRef = ref(storage, storagePath);
      await uploadBytes(storageRef, file, { contentType: "application/pdf" });
      const receiptUrl = await getDownloadURL(storageRef);

      await updateDoc(doc(db, "payments", invoice.id), {
        receiptUrl,
        receiptName: file.name,
        receiptStoragePath: storagePath,
        status: "Under Review",
        rejectionReason: "",
        uploadedAt: new Date().toISOString(),
      });

      setNotice(
        `PDF receipt "${file.name}" uploaded for ${invoice.projectTitle}. Status is now Under Review.`
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to upload PDF receipt."
      );
    } finally {
      setUploadingId(null);
    }
  };

  const statusBadge = (status: PaymentInvoice["status"]) => {
    switch (status) {
      case "Confirmed":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300">
            <CheckCircle2 className="h-3.5 w-3.5" /> Confirmed
          </span>
        );
      case "Under Review":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/20 px-3 py-1 text-xs font-semibold text-cyan-300">
            <Clock className="h-3.5 w-3.5" /> Under Review
          </span>
        );
      case "Rejected":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/20 px-3 py-1 text-xs font-semibold text-rose-200">
            <XCircle className="h-3.5 w-3.5" /> Rejected
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-3 py-1 text-xs font-semibold text-amber-200">
            <AlertCircle className="h-3.5 w-3.5" /> Unpaid
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Studio Bank Details Card (only visible once the client has an issued invoice) */}
      {bank && invoices.length > 0 && (
        <GlassCard hoverEffect={false} className="p-6 space-y-3">
          <div className="flex items-center gap-2 font-bold text-[#F5F7FF]">
            <Landmark className="h-5 w-5 text-cyan-400" />
            NexNikk Bank Transfer Details
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-sm">
            <div className="rounded-xl border border-white/10 bg-[#030712]/60 p-3">
              <p className="text-xs text-[#9AA3C2]">Bank Name</p>
              <p className="font-semibold text-[#F5F7FF]">{bank.bankName}</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#030712]/60 p-3">
              <p className="text-xs text-[#9AA3C2]">Account Holder</p>
              <p className="font-semibold text-[#F5F7FF]">{bank.accountHolder}</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#030712]/60 p-3">
              <p className="text-xs text-[#9AA3C2]">Account Number</p>
              <p className="font-semibold text-[#F5F7FF]">{bank.accountNumber}</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#030712]/60 p-3">
              <p className="text-xs text-[#9AA3C2]">SWIFT / IFSC / Branch</p>
              <p className="font-semibold text-[#F5F7FF]">{bank.routingOrSwift}</p>
            </div>
          </div>
          {bank.instructions && (
            <p className="text-sm text-[#C3C9E0]">{bank.instructions}</p>
          )}
        </GlassCard>
      )}

      {error && (
        <div role="alert" className="rounded-xl border border-rose-400/40 bg-rose-500/15 p-4 text-sm text-rose-200">
          {error}
        </div>
      )}
      {notice && (
        <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/15 p-4 text-sm text-emerald-200">
          {notice}
        </div>
      )}

      {/* Invoices List */}
      {invoices.length === 0 ? (
        <GlassCard hoverEffect={false} className="p-8 text-center space-y-2">
          <Banknote className="mx-auto h-10 w-10 text-cyan-400" />
          <h3 className="text-xl font-bold text-[#F5F7FF]">No Invoices Issued Yet</h3>
          <p className="text-base text-[#C3C9E0]">
            Once NexNikk sends your quote and invoice for advance or final payment, it will appear
            here.
          </p>
        </GlassCard>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {invoices.map((inv) => {
            const canUpload = inv.status === "Unpaid" || inv.status === "Rejected";
            const invBank = inv.bankDetails || bank;
            return (
              <GlassCard key={inv.id} hoverEffect={false} className="p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <span className="rounded-md bg-violet-500/20 px-2.5 py-0.5 text-xs font-semibold uppercase text-violet-300">
                      {inv.phase === "final" ? "Final Payment" : "Advance Payment"}
                    </span>
                    <h3 className="mt-2 text-lg font-bold text-[#F5F7FF]">
                      {inv.projectTitle}
                    </h3>
                  </div>
                  {statusBadge(inv.status)}
                </div>

                <div className="grid grid-cols-2 gap-3 rounded-xl border border-white/10 bg-[#030712]/60 p-3.5 text-sm">
                  <div>
                    <p className="text-xs text-[#9AA3C2]">Amount</p>
                    <p className="text-lg font-bold text-[#F5F7FF]">
                      {inv.currency} {inv.amount}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#9AA3C2]">Due Date</p>
                    <p className="font-semibold text-[#F5F7FF]">{inv.dueDate || "Upon receipt"}</p>
                  </div>
                </div>

                {inv.notes && (
                  <p className="text-sm text-[#C3C9E0]">{inv.notes}</p>
                )}

                {inv.status === "Rejected" && inv.rejectionReason && (
                  <div className="rounded-xl border border-rose-400/40 bg-rose-500/10 p-3 text-sm text-rose-200">
                    <strong>Rejection reason:</strong> {inv.rejectionReason}
                  </div>
                )}

                {invBank && (
                  <p className="text-xs text-[#9AA3C2]">
                    Pay to: {invBank.bankName} • Acc: {invBank.accountNumber}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  {inv.receiptUrl && (
                    <a
                      href={inv.receiptUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-cyan-300 hover:underline"
                    >
                      <FileText className="h-4 w-4" />
                      {inv.receiptName || "View Uploaded PDF"}
                    </a>
                  )}

                  {canUpload && (
                    <label className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-gradient-brand px-4 py-2 text-sm font-semibold text-[#F5F7FF] cursor-pointer">
                      <Upload className="h-4 w-4" />
                      {uploadingId === inv.id
                        ? "Uploading PDF..."
                        : inv.status === "Rejected"
                          ? "Re-upload PDF Receipt"
                          : "Upload PDF Receipt"}
                      <input
                        type="file"
                        accept="application/pdf,.pdf"
                        className="hidden"
                        disabled={uploadingId === inv.id}
                        onChange={(e) => handleUploadReceipt(inv, e)}
                      />
                    </label>
                  )}
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
