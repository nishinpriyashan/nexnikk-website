import * as admin from "firebase-admin";
import { onDocumentUpdated } from "firebase-functions/v2/firestore";
import { defineSecret } from "firebase-functions/params";
import { sendEmailWithLog } from "./emailService";

if (!admin.apps.length) {
  admin.initializeApp();
}

const db = admin.firestore();
const resendApiKey = defineSecret("RESEND_API_KEY");
const smtpUser = defineSecret("SMTP_USER");
const smtpPass = defineSecret("SMTP_PASS");

export const onPaymentUpdated = onDocumentUpdated(
  {
    document: "payments/{paymentId}",
    secrets: [resendApiKey, smtpUser, smtpPass],
  },
  async (event) => {
    const before = event.data?.before.data();
    const after = event.data?.after.data();
    if (!before || !after) return;

    const paymentId = event.params.paymentId;
    const clientEmail = String(after.clientEmail || "").trim();
    const clientId = String(after.clientId || "");
    const projectTitle = String(after.projectTitle || "Your NexNikk Project");
    const phaseLabel = after.phase === "final" ? "Final Payment" : "Advance Payment";
    const amountStr = `${after.currency || "USD"} ${after.amount ?? ""}`;

    // 1. Admin confirmed the payment -> email confirmation + in-app notification
    if (before.status !== "Confirmed" && after.status === "Confirmed") {
      if (clientId) {
        await db.collection("notifications").add({
          userId: clientId,
          title: `Payment Confirmed (${phaseLabel})`,
          body: `Your ${phaseLabel.toLowerCase()} of ${amountStr} for "${projectTitle}" has been confirmed.`,
          type: "payment",
          projectId: after.projectId || "",
          read: false,
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
        });
      }

      if (clientEmail) {
        await sendEmailWithLog({
          to: clientEmail,
          replyTo: "nexnikk@gmail.com",
          subject: `[NexNikk] Payment Confirmed — ${projectTitle}`,
          text: [
            `Hello ${after.clientName || "there"},`,
            ``,
            `We have verified and confirmed your ${phaseLabel} for "${projectTitle}".`,
            ``,
            `Amount: ${amountStr}`,
            `Invoice ID: ${paymentId}`,
            ``,
            `You can view your updated project status anytime in the NexNikk Client Portal.`,
            ``,
            `Thank you for building with NexNikk!`,
            `nexnikk@gmail.com`,
          ].join("\n"),
          type: "payment_confirmed",
          relatedId: paymentId,
          resendApiKey: resendApiKey.value(),
          smtpUser: smtpUser.value(),
          smtpPass: smtpPass.value(),
        });
      }
    }

    // 2. Admin rejected the PDF receipt -> in-app notification + email with reason
    if (before.status !== "Rejected" && after.status === "Rejected") {
      const reason = String(after.rejectionReason || "Receipt could not be verified.");
      if (clientId) {
        await db.collection("notifications").add({
          userId: clientId,
          title: `Payment Receipt Rejected (${phaseLabel})`,
          body: `${reason} Please upload a clear PDF receipt in the Payments tab.`,
          type: "payment",
          projectId: after.projectId || "",
          read: false,
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
        });
      }

      if (clientEmail) {
        await sendEmailWithLog({
          to: clientEmail,
          replyTo: "nexnikk@gmail.com",
          subject: `[NexNikk] Action Needed: Payment Receipt for ${projectTitle}`,
          text: [
            `Hello ${after.clientName || "there"},`,
            ``,
            `We could not verify your ${phaseLabel} receipt (${amountStr}) for "${projectTitle}".`,
            `Reason: ${reason}`,
            ``,
            `Please log into the NexNikk Client Portal and upload a valid PDF receipt.`,
            ``,
            `Questions? Reply to this email or contact nexnikk@gmail.com.`,
          ].join("\n"),
          type: "payment_rejected",
          relatedId: paymentId,
          resendApiKey: resendApiKey.value(),
          smtpUser: smtpUser.value(),
          smtpPass: smtpPass.value(),
        });
      }
    }
  }
);
