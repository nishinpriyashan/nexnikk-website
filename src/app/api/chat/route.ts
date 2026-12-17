import { NextResponse } from "next/server";
import { servicesData } from "@/data/services";
import { siteConfig } from "@/config/site";
import { checkRateLimit, getClientIp } from "@/lib/security/rateLimit";

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const limit = checkRateLimit("ai_chat", ip, 20, 5 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Rate limit reached. Please wait a few minutes or email nexnikk@gmail.com." },
        {
          status: 429,
          headers: { "Retry-After": String(limit.retryAfterSec ?? 60) },
        }
      );
    }

    const body = await req.json();
    const message = typeof body.message === "string" ? body.message.trim() : "";

    if (!message || message.length > 1500) {
      return NextResponse.json(
        { error: "Please enter a message under 1500 characters." },
        { status: 400 }
      );
    }

    const functionsBase = process.env.NEXT_PUBLIC_FUNCTIONS_URL?.replace(/\/$/, "");
    if (functionsBase) {
      const upstream = await fetch(`${functionsBase}/aiChat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await upstream.json();
      return NextResponse.json(data, { status: upstream.status });
    }

    // Local preview response when Cloud Functions URL is not yet connected
    const lower = message.toLowerCase();
    const matchedService = servicesData.find(
      (s) =>
        lower.includes(s.title.toLowerCase()) ||
        s.slug.split("-").some((w) => w.length > 3 && lower.includes(w))
    );

    const reply = matchedService
      ? `NexNikk offers **${matchedService.title}**: ${matchedService.shortDesc} Would you like to share your email so we can send a tailored quote?`
      : `Thanks for asking! NexNikk specializes in ${servicesData.length} services including Flutter cross-platform apps, Kotlin native Android apps, Web Applications, Custom Business Software, AI-Powered Software, LLM Chatbots, UI/UX, Branding, Video, Digital Marketing, and IT Support. Reach us at ${siteConfig.contact.email} or click "Leave Details" below to request a quote.`;

    return NextResponse.json({ reply });
  } catch {
    return NextResponse.json({ error: "Invalid chat request." }, { status: 400 });
  }
}
