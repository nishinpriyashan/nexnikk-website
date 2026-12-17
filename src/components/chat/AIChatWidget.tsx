"use client";

import React, { useRef, useState } from "react";
import { Bot, Send, Sparkles, UserPlus, X } from "lucide-react";
import type { ChatSession } from "firebase/ai";
import { geminiModel } from "@/firebase";
import { Button } from "@/components/ui/Button";
import { servicesData } from "@/data/services";

interface ChatMsg {
  role: "assistant" | "user";
  text: string;
}

const quickPrompts = [
  "Web & Mobile Apps",
  "UI/UX & Branding",
  "AI & Custom Software",
];

export function AIChatWidget() {
  const [open, setOpen] = useState(false);
  const [showLeadForm, setShowLeadForm] = useState(false);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: "assistant",
      text: `Hi! I'm the NexNikk AI Assistant powered by Gemini. Ask me about our ${servicesData.length} services web development, Flutter & Kotlin mobile apps, UI/UX, or branding or tap 'Leave Details' for a quote.`,
    },
  ]);

  const chatSessionRef = useRef<ChatSession | null>(null);
  const lastSentAtRef = useRef<number>(0);

  const [leadName, setLeadName] = useState("");
  const [leadEmail, setLeadEmail] = useState("");
  const [leadNotes, setLeadNotes] = useState("");

  const askAssistant = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || sending) return;

    // Gentle client-side anti-spam throttle (1.2s between requests)
    const now = Date.now();
    if (now - lastSentAtRef.current < 1200) return;
    lastSentAtRef.current = now;

    setMessages((prev) => [...prev, { role: "user", text }]);
    setInput("");
    setSending(true);

    try {
      if (geminiModel) {
        if (!chatSessionRef.current) {
          chatSessionRef.current = geminiModel.startChat();
        }
        const result = await chatSessionRef.current.sendMessage(text);
        const replyText = result.response.text();
        if (replyText) {
          setMessages((prev) => [...prev, { role: "assistant", text: replyText }]);
          return;
        }
      }

      // Fallback to server-side /api/chat route if Firebase AI Logic isn't active
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: data.reply || data.error || "Please email nexnikk@gmail.com for assistance.",
        },
      ]);
    } catch {
      // Fallback gracefully if Firebase AI Logic API isn't enabled in Firebase Console yet
      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: text }),
        });
        const data = await res.json();
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            text: data.reply || "Please reach us at nexnikk@gmail.com for help with your project.",
          },
        ]);
      } catch {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            text: "Connection error. Please reach us at nexnikk@gmail.com.",
          },
        ]);
      }
    } finally {
      setSending(false);
    }
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    await askAssistant(input);
  };

  const submitLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadName.trim() || !leadEmail.trim()) return;
    setSending(true);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: leadName,
          email: leadEmail,
          serviceInterest: "AI Assistant Lead",
          budgetRange: "Not specified",
          message: leadNotes || "Requested callback via AI Chat Widget",
          source: "ai_chat",
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.id) {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            text: data.error || "Unable to save your details right now. Please email nexnikk@gmail.com.",
          },
        ]);
        return;
      }
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: `Sent! Thanks ${leadName}, your details were saved for nexnikk@gmail.com. We'll follow up shortly.`,
        },
      ]);
      setShowLeadForm(false);
      setLeadName("");
      setLeadEmail("");
      setLeadNotes("");
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "Network error while saving details. Please email nexnikk@gmail.com directly.",
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40">
      {open && (
        <div
          role="dialog"
          aria-label="NexNikk AI Assistant"
          className="mb-3 flex h-[min(480px,72vh)] w-[calc(100vw-2rem)] max-w-[380px] flex-col overflow-hidden rounded-2xl bg-[#0B1226] border border-white/15 shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/12 px-3.5 py-2.5 bg-gradient-brand text-[#F5F7FF]">
            <div className="flex items-center gap-2">
              <Bot className="h-5 w-5 shrink-0" />
              <div>
                <p className="text-sm font-bold leading-none">NexNikk AI</p>
                <p className="text-[11px] opacity-90">Innovate • Intelligence • Infinity</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setShowLeadForm((v) => !v)}
                className="inline-flex min-h-[44px] items-center gap-1 rounded-xl bg-white/15 px-2.5 text-xs font-semibold hover:bg-white/25 cursor-pointer"
              >
                <UserPlus className="h-3.5 w-3.5" /> Leave Details
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close AI Assistant"
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl hover:bg-white/15 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {showLeadForm ? (
            <form onSubmit={submitLead} className="flex-1 space-y-3 overflow-y-auto p-4 text-base">
              <p className="font-semibold text-[#F5F7FF]">
                Request a Project Callback
              </p>
              <input
                type="text"
                required
                placeholder="Your Name *"
                value={leadName}
                onChange={(e) => setLeadName(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-white/15 bg-[#030712] px-3.5 py-2 text-base text-[#F5F7FF] placeholder:text-[#8E98BC] focus:border-cyan-400 focus:outline-none"
              />
              <input
                type="email"
                required
                placeholder="Your Email *"
                value={leadEmail}
                onChange={(e) => setLeadEmail(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-white/15 bg-[#030712] px-3.5 py-2 text-base text-[#F5F7FF] placeholder:text-[#8E98BC] focus:border-cyan-400 focus:outline-none"
              />
              <textarea
                rows={3}
                placeholder="What would you like to build?"
                value={leadNotes}
                onChange={(e) => setLeadNotes(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#030712] px-3.5 py-2 text-base text-[#F5F7FF] placeholder:text-[#8E98BC] focus:border-cyan-400 focus:outline-none"
              />
              <Button type="submit" variant="primary" size="md" className="w-full" disabled={sending}>
                {sending ? "Sending..." : "Send to NexNikk"}
              </Button>
            </form>
          ) : (
            <>
              <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm sm:text-base leading-relaxed">
                {messages.map((m, idx) => (
                  <div
                    key={idx}
                    className={`rounded-xl px-3.5 py-2.5 whitespace-pre-wrap ${m.role === "user"
                      ? "ml-6 bg-blue-600 text-[#F5F7FF]"
                      : "mr-4 bg-[#030712] border border-white/10 text-[#C3C9E0]"
                      }`}
                  >
                    {m.text}
                  </div>
                ))}

                {messages.length === 1 && !sending && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {quickPrompts.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => askAssistant(`Tell me about NexNikk's ${q} services`)}
                        className="min-h-[44px] rounded-full border border-cyan-400/35 bg-[#030712] px-3.5 py-1.5 text-xs font-semibold text-cyan-300 hover:border-cyan-300 hover:bg-cyan-500/10 cursor-pointer"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                )}

                {sending && (
                  <div className="mr-6 rounded-xl bg-[#030712] border border-white/10 px-3.5 py-2 text-sm text-cyan-300">
                    Thinking...
                  </div>
                )}
              </div>

              <form
                onSubmit={sendMessage}
                className="flex items-center gap-2 border-t border-white/12 p-3"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about web, mobile, UI/UX, branding..."
                  className="min-h-[44px] flex-1 rounded-xl border border-white/15 bg-[#030712] px-3.5 py-2 text-base text-[#F5F7FF] placeholder:text-[#8E98BC] focus:border-cyan-400 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={sending}
                  aria-label="Send message"
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-brand text-[#F5F7FF] cursor-pointer"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Toggle NexNikk AI Assistant"
        aria-expanded={open}
        className="inline-flex h-11 min-w-[44px] sm:h-12 items-center justify-center gap-2 rounded-full bg-gradient-brand px-3.5 sm:px-4 text-sm font-semibold text-[#F5F7FF] shadow-[0_6px_22px_rgba(37,99,235,0.45)] hover:brightness-110 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 transition-all cursor-pointer"
      >
        <Sparkles className="h-4 w-4 shrink-0" />
        <span className="hidden sm:inline">Ask NexNikk AI</span>
      </button>
    </div>
  );
}
