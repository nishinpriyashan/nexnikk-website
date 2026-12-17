import * as admin from "firebase-admin";
import * as nodemailer from "nodemailer";

if (!admin.apps.length) {
  admin.initializeApp();
}

const db = admin.firestore();

export interface EmailSendParams {
  to: string;
  replyTo?: string;
  subject: string;
  text: string;
  html?: string;
  type: "enquiry" | "project_request" | "payment_confirmed" | "payment_rejected";
  relatedId: string;
  resendApiKey?: string;
  resendFrom?: string;
  smtpUser?: string;
  smtpPass?: string;
  existingLogId?: string;
  previousAttempts?: number;
}

/**
 * Sends transactional email via Resend (preferred) or Gmail SMTP,
 * logging every success or failure into Firestore `emailLogs`.
 */
export async function sendEmailWithLog(params: EmailSendParams): Promise<{
  ok: boolean;
  logId: string;
  error?: string;
}> {
  const attempts = (params.previousAttempts || 0) + 1;
  const logRef = params.existingLogId
    ? db.collection("emailLogs").doc(params.existingLogId)
    : db.collection("emailLogs").doc();

  const baseRecord = {
    to: params.to,
    replyTo: params.replyTo || "",
    subject: params.subject,
    text: params.text,
    html: params.html || "",
    type: params.type,
    relatedId: params.relatedId,
    attempts,
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  };

  try {
    let provider = "none";

    if (params.resendApiKey) {
      provider = "resend";
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${params.resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: params.resendFrom || "NexNikk Studio <onboarding@resend.dev>",
          to: [params.to],
          reply_to: params.replyTo || undefined,
          subject: params.subject,
          text: params.text,
          html: params.html || undefined,
        }),
      });
      if (!res.ok) {
        const bodyText = await res.text();
        throw new Error(`Resend HTTP ${res.status}: ${bodyText}`);
      }
    } else if (params.smtpUser && params.smtpPass) {
      provider = "smtp";
      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: { user: params.smtpUser, pass: params.smtpPass },
      });
      await transporter.sendMail({
        from: `"NexNikk Website" <${params.smtpUser}>`,
        to: params.to,
        replyTo: params.replyTo || undefined,
        subject: params.subject,
        text: params.text,
        html: params.html || undefined,
      });
    } else {
      throw new Error("No email provider secret configured (set RESEND_API_KEY or SMTP_USER/SMTP_PASS).");
    }

    await logRef.set(
      {
        ...baseRecord,
        provider,
        status: "sent",
        lastError: "",
        ...(params.existingLogId ? {} : { createdAt: admin.firestore.FieldValue.serverTimestamp() }),
      },
      { merge: true }
    );

    return { ok: true, logId: logRef.id };
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    await logRef.set(
      {
        ...baseRecord,
        provider: params.resendApiKey ? "resend" : params.smtpUser ? "smtp" : "unconfigured",
        status: "failed",
        lastError: errorMessage.slice(0, 1000),
        ...(params.existingLogId ? {} : { createdAt: admin.firestore.FieldValue.serverTimestamp() }),
      },
      { merge: true }
    );
    return { ok: false, logId: logRef.id, error: errorMessage };
  }
}
