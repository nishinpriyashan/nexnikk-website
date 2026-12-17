import { onDocumentCreated } from "firebase-functions/v2/firestore";
import { defineSecret } from "firebase-functions/params";
import { sendEmailWithLog } from "./emailService";

const resendApiKey = defineSecret("RESEND_API_KEY");
const smtpUser = defineSecret("SMTP_USER");
const smtpPass = defineSecret("SMTP_PASS");

const NOTIFY_EMAIL = "nexnikk@gmail.com";

export const onProjectRequestCreated = onDocumentCreated(
  {
    document: "clientProjects/{projectId}",
    secrets: [resendApiKey, smtpUser, smtpPass],
  },
  async (event) => {
    const data = event.data?.data();
    if (!data) return;

    const projectId = event.params.projectId;
    const reqDetails = data.requestDetails || {};
    const projectType = String(reqDetails.projectType || "Custom Project");
    const clientName = String(data.clientName || "Client");
    const clientEmail = String(data.clientEmail || "N/A");
    const llm = reqDetails.llmDetails;

    const lines = [
      `New Client Project Request submitted in the NexNikk Portal:`,
      ``,
      `Project ID: ${projectId}`,
      `Title: ${data.title}`,
      `Type: ${projectType}`,
      `Client: ${clientName} (${clientEmail})`,
      `Budget: ${reqDetails.budget || "Not specified"}`,
      `Deadline: ${reqDetails.deadline || "Flexible"}`,
      `Platforms: ${Array.isArray(reqDetails.platforms) ? reqDetails.platforms.join(", ") : "N/A"}`,
      ``,
      `Goals: ${reqDetails.goals || "N/A"}`,
      `Features: ${reqDetails.features || "N/A"}`,
      `Target Users: ${reqDetails.targetUsers || "N/A"}`,
      `Reference Links: ${reqDetails.referenceLinks || "None"}`,
    ];

    if (llm) {
      lines.push(
        ``,
        `--- LLM Project Details ---`,
        `Use Case: ${llm.useCase || "N/A"}`,
        `Data Source: ${llm.dataSource || "N/A"}`,
        `Languages: ${llm.languages || "N/A"}`,
        `Privacy Needs: ${llm.privacyNeeds || "N/A"}`
      );
    }

    await sendEmailWithLog({
      to: NOTIFY_EMAIL,
      replyTo: clientEmail !== "N/A" ? clientEmail : undefined,
      subject: `[NexNikk Project Request] ${data.title} (${projectType})`,
      text: lines.join("\n"),
      type: "project_request",
      relatedId: projectId,
      resendApiKey: resendApiKey.value(),
      smtpUser: smtpUser.value(),
      smtpPass: smtpPass.value(),
    });
  }
);
