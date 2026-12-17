import * as admin from "firebase-admin";
import { onRequest } from "firebase-functions/v2/https";
import { defineSecret } from "firebase-functions/params";

if (!admin.apps.length) {
  admin.initializeApp();
}

const db = admin.firestore();
const geminiApiKey = defineSecret("GEMINI_API_KEY");

const SYSTEM_PROMPT = `You are the NexNikk AI Assistant ("NexNikk" — Tagline: "Innovate • Intelligence • Infinity").
NexNikk is a creative technology company serving individuals, startups, and small businesses with 17 specialized services across Software, App Development, AI, and Design:
1. Flutter Cross-Platform Apps (iOS, Android & web from a single codebase)
2. Kotlin Native Android Apps (Jetpack Compose, deep Android hardware & offline features)
3. Web Applications (Next.js, React, TypeScript, Firebase)
4. Custom Business Software (CRMs, dashboards, booking & inventory tools)
5. AI-Powered Software (LLM features, RAG search, rate-limited APIs)
6. Web Design & Development
7. Mobile Apps
8. Custom Software
9. AI Automation
10. LLM Projects & Chatbots
11. UI/UX Design
12. Logo & Brand Design
13. Social Media Design
14. Video Editing
15. Digital Marketing
16. CV & Portfolio Websites
17. IT Support for Small Businesses

Contact:
- Email: nexnikk@gmail.com
- Instagram: https://www.instagram.com/nexnikk.studio/?hl=en
- Phone/WhatsApp: Launching soon (direct users to email nexnikk@gmail.com or leave their details here).

Tone: futuristic, confident, friendly, clear, concise. Never invent fake client names or fake prices.
If the user wants a quote or to start a project, politely ask for their name, email, and what they want to build so we can log their lead.`;

async function checkChatRateLimit(ip: string): Promise<boolean> {
  const key = `aichat_${ip.replace(/[^a-zA-Z0-9_.-]/g, "_")}`;
  const ref = db.collection("rateLimits").doc(key);
  const now = Date.now();
  const windowMs = 10 * 60 * 1000; // 10 minutes
  const maxRequests = 20;

  return db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) {
      tx.set(ref, { count: 1, windowStart: now });
      return true;
    }
    const data = snap.data() as { count: number; windowStart: number };
    if (now - data.windowStart > windowMs) {
      tx.set(ref, { count: 1, windowStart: now });
      return true;
    }
    if (data.count >= maxRequests) return false;
    tx.update(ref, { count: data.count + 1 });
    return true;
  });
}

export const aiChat = onRequest(
  { cors: true, secrets: [geminiApiKey] },
  async (req, res) => {
    if (req.method !== "POST") {
      res.status(405).json({ error: "Method not allowed" });
      return;
    }

    const clientIp = (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() || "unknown";
    const allowed = await checkChatRateLimit(clientIp);
    if (!allowed) {
      res.status(429).json({
        error: "Rate limit reached. Please wait a few minutes or email nexnikk@gmail.com.",
      });
      return;
    }

    const { message, lead } = req.body || {};

    // Optional lead capture from AI assistant
    if (lead && typeof lead.email === "string" && typeof lead.name === "string") {
      await db.collection("enquiries").add({
        name: String(lead.name).trim().slice(0, 120),
        email: String(lead.email).trim().slice(0, 120),
        serviceInterest: String(lead.serviceInterest || "AI Assistant Lead").slice(0, 120),
        message: String(lead.notes || message || "Captured via AI Assistant").slice(0, 2000),
        source: "ai_chat",
        status: "new",
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    }

    if (typeof message !== "string" || !message.trim() || message.length > 1500) {
      res.status(400).json({ error: "Please provide a valid message (max 1500 characters)." });
      return;
    }

    const apiKey = geminiApiKey.value();
    if (!apiKey) {
      res.status(503).json({
        reply:
          "Our AI Assistant is currently in offline setup mode. You can still reach NexNikk directly at nexnikk@gmail.com or submit a quote request on our Contact page!",
      });
      return;
    }

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
            contents: [{ role: "user", parts: [{ text: message.trim() }] }],
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`Gemini API status ${response.status}`);
      }

      const json = (await response.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      const reply =
        json.candidates?.[0]?.content?.parts?.[0]?.text ||
        "Thanks for reaching out! Feel free to email nexnikk@gmail.com for detailed project help.";

      res.status(200).json({ reply });
    } catch (err) {
      console.error("aiChat error:", err);
      res.status(500).json({
        reply:
          "I hit a temporary snag connecting to our AI engine. Please email nexnikk@gmail.com or use the Contact form!",
      });
    }
  }
);
