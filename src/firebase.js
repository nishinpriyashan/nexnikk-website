import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAI, getGenerativeModel, GoogleAIBackend } from "firebase/ai";
import { getAnalytics, isSupported as isAnalyticsSupported } from "firebase/analytics";
import { initializeAppCheck, ReCaptchaV3Provider } from "firebase/app-check";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

const isConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId
);

const NEXNIKK_SYSTEM_INSTRUCTION = `You are the NexNikk AI Assistant ("NexNikk" — Tagline: "Innovate • Intelligence • Infinity").
NexNikk is a creative technology company serving individuals, startups, and small businesses.
Our core services include:
- Web Development & Web Applications (Next.js, React, TypeScript, Tailwind CSS, interactive 3D with Three.js)
- Mobile App Development: Flutter (cross-platform iOS & Android) and Kotlin (native Android with Jetpack Compose)
- Custom Business Software & AI-Powered Software (dashboards, portals, LLM chatbots, RAG search, AI automation)
- UI/UX Design, Logo & Brand Design, Social Media Design, Video Editing
- Digital Marketing, CV & Portfolio Websites, and IT Support for Small Businesses

Contact details:
- Email: nexnikk@gmail.com
- Instagram: https://www.instagram.com/nexnikk.studio/?hl=en
- Phone & WhatsApp: Launching soon (invite visitors to email nexnikk@gmail.com or click "Leave Details" in this chat).

Tone: futuristic, confident, friendly, and clear. Keep answers concise (2–4 sentences unless asked for details). Never invent fake client names, reviews, or prices.`;

export const app = isConfigured
  ? getApps().length
    ? getApp()
    : initializeApp(firebaseConfig)
  : null;

export const auth = app ? getAuth(app) : null;
export const db = app ? getFirestore(app) : null;
export const storage = app ? getStorage(app) : null;

// Initialize Firebase AI Logic (Gemini Developer API via GoogleAIBackend)
export const ai = app ? getAI(app, { backend: new GoogleAIBackend() }) : null;
export const geminiModel = ai
  ? getGenerativeModel(ai, {
      model: "gemini-2.5-flash",
      systemInstruction: NEXNIKK_SYSTEM_INSTRUCTION,
    })
  : null;

if (typeof window !== "undefined" && app) {
  const recaptchaKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;
  if (recaptchaKey) {
    initializeAppCheck(app, {
      provider: new ReCaptchaV3Provider(recaptchaKey),
      isTokenAutoRefreshEnabled: true,
    });
  }
  isAnalyticsSupported().then((ok) => {
    if (ok) getAnalytics(app);
  });
}

export default geminiModel;
