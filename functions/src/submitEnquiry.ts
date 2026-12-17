import * as admin from "firebase-admin";
import { onRequest } from "firebase-functions/v2/https";

if (!admin.apps.length) {
  admin.initializeApp();
}

const db = admin.firestore();

/**
 * Simple Firestore-backed sliding window rate limiter.
 */
async function checkRateLimit(key: string, maxRequests: number, windowMs: number): Promise<boolean> {
  const ref = db.collection("rateLimits").doc(key);
  const now = Date.now();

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
    if (data.count >= maxRequests) {
      return false;
    }
    tx.update(ref, { count: data.count + 1 });
    return true;
  });
}

export const submitEnquiry = onRequest({ cors: true }, async (req, res) => {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const clientIp = (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() || "unknown";
  const allowed = await checkRateLimit(`enquiry_${clientIp.replace(/[^a-zA-Z0-9_.-]/g, "_")}`, 5, 15 * 60 * 1000);
  if (!allowed) {
    res.status(429).json({ error: "Too many requests. Please try again in a few minutes." });
    return;
  }

  const body = req.body || {};
  if (typeof body.honeypot === "string" && body.honeypot.trim().length > 0) {
    res.status(200).json({ ok: true });
    return;
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";

  if (!name || !email || !message || name.length > 120 || message.length > 4000) {
    res.status(400).json({ error: "Valid name, email, and message are required." });
    return;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    res.status(400).json({ error: "Invalid email format." });
    return;
  }

  const docRef = await db.collection("enquiries").add({
    name,
    email,
    phone: typeof body.phone === "string" ? body.phone.trim().slice(0, 40) : "",
    company: typeof body.company === "string" ? body.company.trim().slice(0, 120) : "",
    serviceInterest:
      typeof body.serviceInterest === "string" ? body.serviceInterest.trim().slice(0, 120) : "General",
    budgetRange:
      typeof body.budgetRange === "string" ? body.budgetRange.trim().slice(0, 80) : "Not specified",
    message,
    source: body.source === "ai_chat" ? "ai_chat" : "contact_form",
    status: "new",
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  res.status(201).json({ ok: true, id: docRef.id });
});
