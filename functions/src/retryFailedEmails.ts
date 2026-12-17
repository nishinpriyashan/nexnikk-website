import * as admin from "firebase-admin";
import { onRequest } from "firebase-functions/v2/https";
import { onSchedule } from "firebase-functions/v2/scheduler";
import { defineSecret } from "firebase-functions/params";
import { sendEmailWithLog } from "./emailService";

if (!admin.apps.length) {
  admin.initializeApp();
}

const db = admin.firestore();
const resendApiKey = defineSecret("RESEND_API_KEY");
const smtpUser = defineSecret("SMTP_USER");
const smtpPass = defineSecret("SMTP_PASS");

const ADMIN_EMAIL = "nexnikk@gmail.com";

async function processFailedEmails(limitCount = 20): Promise<{ retried: number; succeeded: number }> {
  const snap = await db
    .collection("emailLogs")
    .where("status", "==", "failed")
    .limit(limitCount)
    .get();

  let retried = 0;
  let succeeded = 0;

  for (const docSnap of snap.docs) {
    const data = docSnap.data();
    const attempts = Number(data.attempts || 1);
    if (attempts >= 5) continue;

    retried += 1;
    const res = await sendEmailWithLog({
      to: String(data.to || ADMIN_EMAIL),
      replyTo: data.replyTo ? String(data.replyTo) : undefined,
      subject: String(data.subject || "[NexNikk] Notification Retry"),
      text: String(data.text || ""),
      html: data.html ? String(data.html) : undefined,
      type: data.type || "enquiry",
      relatedId: String(data.relatedId || docSnap.id),
      resendApiKey: resendApiKey.value(),
      smtpUser: smtpUser.value(),
      smtpPass: smtpPass.value(),
      existingLogId: docSnap.id,
      previousAttempts: attempts,
    });
    if (res.ok) succeeded += 1;
  }

  return { retried, succeeded };
}

export const retryFailedEmailsScheduled = onSchedule(
  {
    schedule: "every 15 minutes",
    secrets: [resendApiKey, smtpUser, smtpPass],
  },
  async () => {
    const summary = await processFailedEmails(25);
    console.log("Scheduled email retry summary:", summary);
  }
);

export const retryFailedEmailsHttp = onRequest(
  {
    cors: true,
    secrets: [resendApiKey, smtpUser, smtpPass],
  },
  async (req, res) => {
    if (req.method !== "POST") {
      res.status(405).json({ error: "Method not allowed" });
      return;
    }

    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
    if (!token) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    try {
      const decoded = await admin.auth().verifyIdToken(token);
      if (decoded.email?.toLowerCase() !== ADMIN_EMAIL) {
        res.status(403).json({ error: "Admin privileges required." });
        return;
      }
      const summary = await processFailedEmails(25);
      res.status(200).json({ ok: true, ...summary });
    } catch {
      res.status(401).json({ error: "Invalid auth token" });
    }
  }
);
