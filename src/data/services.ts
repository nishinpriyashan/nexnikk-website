import { ServiceItem } from "@/types";

export const servicesData: ServiceItem[] = [
  // Core Software & App Development Pillars
  {
    slug: "flutter-app-development",
    title: "Flutter Cross-Platform Apps",
    shortDesc:
      "Single-codebase iOS, Android, and web apps built with Flutter for crisp 60fps UI and faster launch.",
    fullDesc:
      "Launch on both iOS and Android without doubling your budget. We engineer expressive, responsive Flutter applications backed by Firebase Authentication, Cloud Firestore, real-time sync, and smooth native-feel animations.",
    category: "software",
    iconName: "Smartphone",
    deliverables: [
      "Unified Flutter codebase for iOS & Android",
      "Custom Material & adaptive Cupertino UI",
      "Firebase Auth, Firestore & push notifications",
      "App Store & Google Play release preparation",
    ],
    idealFor: "Startups and businesses launching high-polish cross-platform mobile apps.",
    accentColor: "cyan",
    techBrands: ["flutter", "firebase", "android"],
    isSoftwarePillar: true,
  },
  {
    slug: "kotlin-android-apps",
    title: "Kotlin Native Android Apps",
    shortDesc:
      "Native Android applications crafted with Kotlin & Jetpack Compose for maximum speed and hardware access.",
    fullDesc:
      "When your Android product demands deep OS integration, background services, or pure native performance, we build clean Kotlin architectures using Jetpack Compose, Coroutines, and modern Android Jetpack libraries.",
    category: "software",
    iconName: "Cpu",
    deliverables: [
      "Modern Kotlin + Jetpack Compose UI",
      "Offline-first Room / Firestore synchronization",
      "Camera, sensors, payments & notifications",
      "Google Play Console signing & release support",
    ],
    idealFor: "Android-first businesses, hardware companions, and performance-critical apps.",
    accentColor: "violet",
    techBrands: ["kotlin", "android", "firebase"],
    isSoftwarePillar: true,
  },
  {
    slug: "web-applications",
    title: "Web Applications",
    shortDesc:
      "Full-stack SaaS products, client portals, and interactive web apps engineered with Next.js, React & TypeScript.",
    fullDesc:
      "We architect fast, secure web applications with server-side rendering, role-based authentication, real-time dashboards, and scalable cloud backends—built for Core Web Vitals and long-term maintainability.",
    category: "software",
    iconName: "Globe",
    deliverables: [
      "Next.js App Router, React & strict TypeScript",
      "Role-based auth, APIs & real-time databases",
      "Responsive mobile-first UI & accessibility",
      "Cloud deployment with SEO & analytics",
    ],
    idealFor: "Founders and companies building SaaS platforms, portals, or booking web apps.",
    accentColor: "blue",
    techBrands: ["nextjs", "react", "typescript", "tailwind", "firebase"],
    isSoftwarePillar: true,
  },
  {
    slug: "custom-business-software",
    title: "Custom Business Software",
    shortDesc:
      "Bespoke CRMs, inventory trackers, billing tools, and internal operations dashboards built for your workflow.",
    fullDesc:
      "Replace fragile spreadsheets and disconnected tools with software tailored to how your business actually operates. We design intuitive internal systems with strict access rules, auditability, and automated reporting.",
    category: "software",
    iconName: "Code2",
    deliverables: [
      "Workflow discovery & database schema design",
      "Admin & staff portals with role permissions",
      "Automated PDF/CSV reports & notifications",
      "Secure cloud hosting & backup strategy",
    ],
    idealFor: "Growing small businesses streamlining operations, approvals, and reporting.",
    accentColor: "violet",
    techBrands: ["typescript", "nodejs", "nextjs", "firebase"],
    isSoftwarePillar: true,
  },
  {
    slug: "ai-powered-software",
    title: "AI-Powered Software",
    shortDesc:
      "Intelligent applications with server-side LLM integration, RAG search, smart triage, and rate-limited APIs.",
    fullDesc:
      "Embed practical AI directly into your software products. From document intelligence and automated customer assistants to smart workflow routing, we build reliable LLM features with strict API-key protection and rate limits.",
    category: "software",
    iconName: "Bot",
    deliverables: [
      "Server-side LLM proxy & prompt guardrails",
      "Knowledge-base search (RAG) & summarization",
      "Rate limiting, validation & usage tracking",
      "Seamless UI integration in web or mobile apps",
    ],
    idealFor: "Teams adding intelligent copilots, automation, or AI features to products.",
    accentColor: "cyan",
    techBrands: ["gemini", "python", "nextjs", "firebase"],
    isSoftwarePillar: true,
  },

  // Existing Core Services (Preserved for route continuity)
  {
    slug: "web-design-development",
    title: "Web Design & Development",
    shortDesc:
      "High-speed, responsive, SEO-ready websites and landing pages engineered with Next.js, React, and TypeScript.",
    fullDesc:
      "We craft modern web experiences that combine striking visual design with rock-solid engineering. From high-converting marketing sites to interactive 3D showcases, every build prioritizes Core Web Vitals, accessibility, and scalability.",
    category: "engineering",
    iconName: "Globe",
    deliverables: [
      "Custom responsive UI in Next.js & Tailwind CSS",
      "SEO metadata, Open Graph & sitemap setup",
      "CMS or Firebase backend integration",
      "Performance optimization (Lighthouse 90+ target)",
    ],
    idealFor: "Startups, growing businesses, and creators needing a flagship web presence.",
    accentColor: "blue",
    techBrands: ["nextjs", "react", "typescript", "tailwind"],
  },
  {
    slug: "mobile-apps",
    title: "Mobile Apps",
    shortDesc:
      "Cross-platform Flutter and native Kotlin Android applications built for smooth performance and intuitive mobile UX.",
    fullDesc:
      "Bring your product to users' pockets with clean, reliable mobile applications. Whether you need Flutter cross-platform reach or native Kotlin Android power, we handle architecture, UI/UX, API integration, and store readiness.",
    category: "engineering",
    iconName: "Smartphone",
    deliverables: [
      "Flutter cross-platform or Kotlin native Android build",
      "Authentication, offline sync & push notifications",
      "API & cloud database integration",
      "App Store & Play Store deployment guidance",
    ],
    idealFor: "Founders launching consumer or B2B mobile products.",
    accentColor: "cyan",
    techBrands: ["flutter", "kotlin", "firebase"],
  },
  {
    slug: "custom-software",
    title: "Custom Software",
    shortDesc:
      "Tailored internal tools, dashboards, portals, and workflow systems designed around your exact operations.",
    fullDesc:
      "Off-the-shelf software rarely fits every process. We design and build bespoke web software, client portals, inventory trackers, and booking systems that eliminate manual bottlenecks.",
    category: "engineering",
    iconName: "Code2",
    deliverables: [
      "Requirements architecture & database design",
      "Role-based access control & secure APIs",
      "Admin & client dashboards",
      "Automated testing & cloud hosting setup",
    ],
    idealFor: "Small businesses outgrowing spreadsheets and manual workflows.",
    accentColor: "violet",
    techBrands: ["typescript", "nodejs", "firebase"],
  },
  {
    slug: "ai-automation",
    title: "AI Automation",
    shortDesc:
      "Smart workflows that connect your apps, automate repetitive tasks, and save hours every week.",
    fullDesc:
      "We automate lead routing, document processing, email triage, reporting, and CRM updates using modern AI pipelines and reliable cloud triggers—reducing human error and freeing your team for high-value work.",
    category: "ai",
    iconName: "Workflow",
    deliverables: [
      "Process audit & automation blueprint",
      "Event-driven cloud workflows & webhooks",
      "AI-powered classification, extraction & summaries",
      "Monitoring, error alerts & documentation",
    ],
    idealFor: "Teams looking to scale operations without scaling headcount.",
    accentColor: "cyan",
    techBrands: ["gemini", "python", "firebase"],
  },
  {
    slug: "llm-projects-chatbots",
    title: "LLM Projects & Chatbots",
    shortDesc:
      "Custom AI assistants, RAG knowledge bases, and lead-capturing chatbots with strict server-side security.",
    fullDesc:
      "Deploy intelligent conversational agents trained on your business knowledge. We build secure server-side LLM integrations with rate limiting, prompt guardrails, and CRM/enquiry handoff.",
    category: "ai",
    iconName: "Bot",
    deliverables: [
      "Custom AI chat widget or internal copilot",
      "Document/knowledge-base retrieval (RAG)",
      "Server-side API key protection & rate limiting",
      "Lead capture & analytics integration",
    ],
    idealFor: "Businesses wanting 24/7 intelligent customer support and qualification.",
    accentColor: "violet",
    techBrands: ["gemini", "typescript", "firebase"],
  },
  {
    slug: "ui-ux-design",
    title: "UI/UX Design",
    shortDesc:
      "User-centered interfaces, wireframes, design systems, and interactive prototypes that feel effortless.",
    fullDesc:
      "Great software starts with clarity. We map user journeys, craft clean wireframes, and deliver polished design systems with dark/light modes, micro-interactions, and accessible contrast.",
    category: "design",
    iconName: "Layers",
    deliverables: [
      "User flows & information architecture",
      "High-fidelity UI mockups & component library",
      "Interactive clickable prototypes",
      "Developer-ready design tokens & handoff",
    ],
    idealFor: "Product teams validating an idea or refreshing an existing app.",
    accentColor: "blue",
  },
  {
    slug: "logo-brand-design",
    title: "Logo & Brand Design",
    shortDesc:
      "Memorable logos, color palettes, typography systems, and brand guidelines that stand out.",
    fullDesc:
      "Your brand is your first impression. We craft distinctive visual identities—from geometric and curved marks to complete brand books—ready for web, print, and social media.",
    category: "design",
    iconName: "Sparkles",
    deliverables: [
      "Primary & secondary vector logo suite (SVG, PNG)",
      "Color palette & typography pairing",
      "Brand usage guidelines",
      "Social media & stationery starter kit",
    ],
    idealFor: "New startups, personal brands, and businesses rebranding.",
    accentColor: "violet",
  },
  {
    slug: "social-media-design",
    title: "Social Media Design",
    shortDesc:
      "Scroll-stopping posts, carousels, reels covers, and campaign templates tailored to your brand.",
    fullDesc:
      "Maintain a cohesive, high-impact presence across Instagram, LinkedIn, and X. We design reusable templates and custom campaign visuals that communicate clearly and build trust.",
    category: "design",
    iconName: "Share2",
    deliverables: [
      "Custom post & carousel templates",
      "Story & highlight covers",
      "Campaign launch graphics",
      "Consistent brand styling",
    ],
    idealFor: "Creators, studios, and businesses growing their online audience.",
    accentColor: "cyan",
  },
  {
    slug: "video-editing",
    title: "Video Editing",
    shortDesc:
      "Crisp, engaging edits for reels, product demos, YouTube, and promotional brand stories.",
    fullDesc:
      "Turn raw footage into polished visual stories. We handle pacing, color grading, motion captions, sound cleanup, and format exports optimized for vertical and widescreen platforms.",
    category: "design",
    iconName: "Film",
    deliverables: [
      "Short-form reels & YouTube edits",
      "Motion graphics, titles & captions",
      "Audio balancing & color correction",
      "Multi-aspect ratio exports",
    ],
    idealFor: "Founders, educators, and brands launching video content.",
    accentColor: "blue",
  },
  {
    slug: "digital-marketing",
    title: "Digital Marketing",
    shortDesc:
      "Data-informed SEO, content strategy, and campaign funnels designed for measurable growth.",
    fullDesc:
      "Build visibility that compounds. We combine technical SEO, landing page optimization, analytics tracking, and targeted social campaigns to connect your product with the right audience.",
    category: "growth",
    iconName: "TrendingUp",
    deliverables: [
      "On-page & technical SEO audit",
      "Analytics & conversion tracking setup",
      "Campaign landing page strategy",
      "Monthly performance insights",
    ],
    idealFor: "Small businesses ready to turn website traffic into leads.",
    accentColor: "cyan",
  },
  {
    slug: "cv-portfolio-websites",
    title: "CV & Portfolio Websites",
    shortDesc:
      "Standout personal websites and interactive resumes for developers, designers, and professionals.",
    fullDesc:
      "Go beyond a static PDF. We build fast, memorable personal portfolio websites that showcase your projects, skills, and story—making it easy for recruiters and clients to reach you.",
    category: "engineering",
    iconName: "UserCheck",
    deliverables: [
      "Custom personal brand layout",
      "Project showcase & downloadable CV",
      "Contact form & social links",
      "Custom domain & SEO setup",
    ],
    idealFor: "Individuals, freelancers, engineers, and creatives.",
    accentColor: "violet",
    techBrands: ["nextjs", "tailwind"],
  },
  {
    slug: "it-support",
    title: "IT Support for Small Businesses",
    shortDesc:
      "Reliable troubleshooting, cloud setup, email/domain configuration, and ongoing technical care.",
    fullDesc:
      "Focus on your business while we handle the tech. From setting up business email and domains to securing devices, cloud backups, and website maintenance, we provide friendly, responsive IT support.",
    category: "growth",
    iconName: "LifeBuoy",
    deliverables: [
      "Domain, DNS & business email setup",
      "Cloud workspace & backup configuration",
      "Security hygiene & access management",
      "Ongoing remote technical support",
    ],
    idealFor: "Small businesses without a dedicated in-house IT team.",
    accentColor: "blue",
  },
];

export const softwarePillars = servicesData.filter((s) => s.isSoftwarePillar);

export function getServiceBySlug(slug: string): ServiceItem | undefined {
  return servicesData.find((s) => s.slug === slug);
}
