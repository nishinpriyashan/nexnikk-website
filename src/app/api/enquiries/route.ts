import { NextResponse } from "next/server";
import { EnquiryPayload } from "@/types";
import { checkRateLimit, getClientIp } from "@/lib/security/rateLimit";

interface ExtendedEnquiryPayload extends EnquiryPayload {
  source?: string;
}

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const limit = checkRateLimit("enquiries", ip, 6, 15 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many submissions. Please wait a few minutes or email nexnikk@gmail.com." },
        {
          status: 429,
          headers: { "Retry-After": String(limit.retryAfterSec ?? 60) },
        }
      );
    }

    const body = (await req.json()) as Partial<ExtendedEnquiryPayload>;

    if (body.honeypot && body.honeypot.trim().length > 0) {
      return NextResponse.json({ ok: true, id: "filtered" });
    }

    const name = body.name?.trim() || "";
    const email = body.email?.trim() || "";
    const message = body.message?.trim() || "";

    if (!name || !email || !message || name.length > 120 || message.length > 4000) {
      return NextResponse.json(
        { error: "Valid name, email, and project details are required." },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    const source = body.source === "ai_chat" ? "ai_chat" : "contact_form";
    const payload = {
      name,
      email,
      phone: body.phone?.trim().slice(0, 40) || "",
      company: body.company?.trim().slice(0, 120) || "",
      serviceInterest: body.serviceInterest?.trim().slice(0, 120) || "General",
      budgetRange: body.budgetRange?.trim().slice(0, 80) || "Not specified",
      message,
      source,
    };

    // 1. Prefer Cloud Function when configured (includes IP rate-limiting + server validation)
    const functionsBase = process.env.NEXT_PUBLIC_FUNCTIONS_URL?.replace(/\/$/, "");
    if (functionsBase) {
      const upstream = await fetch(`${functionsBase}/submitEnquiry`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await upstream.json();
      if (!upstream.ok || !data.id) {
        return NextResponse.json(
          { error: data.error || "Unable to save enquiry to Cloud Functions." },
          { status: upstream.status || 502 }
        );
      }
      return NextResponse.json({ ok: true, id: data.id, via: "cloud-function" }, { status: 201 });
    }

    // 2. Persist directly to Firestore via REST API so enquiries are NEVER silently dropped
    const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
    const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
    if (!projectId || !apiKey) {
      return NextResponse.json(
        { error: "Firebase configuration is missing. Could not save enquiry." },
        { status: 500 }
      );
    }

    const firestoreRes = await fetch(
      `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/enquiries?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fields: {
            name: { stringValue: payload.name },
            email: { stringValue: payload.email },
            phone: { stringValue: payload.phone },
            company: { stringValue: payload.company },
            serviceInterest: { stringValue: payload.serviceInterest },
            budgetRange: { stringValue: payload.budgetRange },
            message: { stringValue: payload.message },
            source: { stringValue: payload.source },
            status: { stringValue: "new" },
            createdAt: { timestampValue: new Date().toISOString() },
          },
        }),
      }
    );

    const fsData = (await firestoreRes.json()) as {
      name?: string;
      error?: { message?: string };
    };

    if (!firestoreRes.ok || !fsData.name) {
      return NextResponse.json(
        {
          error: "Could not save enquiry right now. Please try again or email nexnikk@gmail.com.",
        },
        { status: 502 }
      );
    }

    const docId = fsData.name.split("/").pop() || "";
    return NextResponse.json({ ok: true, id: docId, via: "firestore" }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
