import { onDocumentCreated } from "firebase-functions/v2/firestore";
import { defineSecret } from "firebase-functions/params";
import { sendEmailWithLog } from "./emailService";

const resendApiKey = defineSecret("RESEND_API_KEY");
const smtpUser = defineSecret("SMTP_USER");
const smtpPass = defineSecret("SMTP_PASS");

const NOTIFY_EMAIL = "nexnikk@gmail.com";

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export const onEnquiryCreated = onDocumentCreated(
  {
    document: "enquiries/{enquiryId}",
    secrets: [resendApiKey, smtpUser, smtpPass],
  },
  async (event) => {
    const data = event.data?.data();
    if (!data) return;

    const enquiryId = event.params.enquiryId;
    const name = String(data.name || "Unknown");
    const email = String(data.email || "");
    const phone = String(data.phone || "N/A");
    const company = String(data.company || "N/A");
    const service = String(data.serviceInterest || "General");
    const budget = String(data.budgetRange || "Not specified");
    const source = String(data.source || "contact_form");
    const message = String(data.message || "");

    const text = [
      `New enquiry received on NexNikk (${source}):`,
      ``,
      `Enquiry ID: ${enquiryId}`,
      `Name: ${name}`,
      `Email: ${email}`,
      `Phone: ${phone}`,
      `Company: ${company}`,
      `Service: ${service}`,
      `Budget: ${budget}`,
      ``,
      `Message:`,
      message,
    ].join("\n");

    const html = `
      <div style="font-family:Arial,sans-serif;background:#030712;color:#f5f7ff;padding:24px;border-radius:12px;">
        <h2 style="color:#22d3ee;margin-top:0;">New NexNikk Enquiry: ${escapeHtml(service)}</h2>
        <p><strong>Name:</strong> ${escapeHtml(name)}</p>
        <p><strong>Email:</strong> ${escapeHtml(email)}</p>
        <p><strong>Phone:</strong> ${escapeHtml(phone)}</p>
        <p><strong>Company:</strong> ${escapeHtml(company)}</p>
        <p><strong>Budget:</strong> ${escapeHtml(budget)}</p>
        <p><strong>Source:</strong> ${escapeHtml(source)}</p>
        <hr style="border-color:#1e293b;margin:16px 0;" />
        <p style="white-space:pre-wrap;">${escapeHtml(message)}</p>
      </div>
    `;

    const result = await sendEmailWithLog({
      to: NOTIFY_EMAIL,
      replyTo: email,
      subject: `[NexNikk Lead] ${service} — ${name}`,
      text,
      html,
      type: "enquiry",
      relatedId: enquiryId,
      resendApiKey: resendApiKey.value(),
      smtpUser: smtpUser.value(),
      smtpPass: smtpPass.value(),
    });

    if (!result.ok) {
      console.error(`Failed to send enquiry email for ${enquiryId}:`, result.error);
    }
  }
);
