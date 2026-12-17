import { ProjectItem } from "@/types";

export const projectsData: ProjectItem[] = [
  {
    slug: "nexnikk-ai-support-blueprint",
    title: "AI Lead & Support Assistant Blueprint",
    category: "AI & Automation",
    summary:
      "[Placeholder Case Study] A secure, rate-limited conversational assistant architecture that answers service questions and captures qualified leads.",
    challenge:
      "Small businesses often miss after-hours enquiries or expose API keys when embedding AI widgets directly in the browser.",
    solution:
      "Designed a server-side Cloud Function proxy with Firestore rate limiting, structured lead extraction, and instant email notifications.",
    techStack: ["Next.js", "TypeScript", "Firebase Cloud Functions", "Firestore"],
    featured: true,
    isPlaceholder: true,
  },
  {
    slug: "futuristic-saas-portal-concept",
    title: "Client Project & File Portal Concept",
    category: "Web & Software",
    summary:
      "[Placeholder Case Study] A role-based client dashboard for tracking project milestones, exchanging messages, and sharing deliverables.",
    challenge:
      "Clients frequently lose track of project status and files across scattered email threads and chat apps.",
    solution:
      "Built a unified glassmorphic portal backed by Firebase Auth and strict Firestore/Storage rules isolating each client's workspace.",
    techStack: ["React", "Tailwind CSS", "Firebase Auth", "Cloud Storage"],
    featured: true,
    isPlaceholder: true,
  },
  {
    slug: "infinity-brand-identity-system",
    title: "NexNikk Infinity Brand & 3D Web System",
    category: "Brand & UI/UX",
    summary:
      "[Studio Showcase] Visual identity, vector infinity mark, and interactive 3D web design system built for dark and light modes.",
    challenge:
      "Create a cohesive brand language that bridges creative design with futuristic AI and software engineering.",
    solution:
      "Paired a curved dual-N infinity emblem with electric blue, violet, and cyan accents, glassmorphism cards, and lazy-loaded Three.js motion.",
    techStack: ["Three.js", "React Three Fiber", "GSAP", "Framer Motion"],
    featured: true,
    isPlaceholder: false,
  },
  {
    slug: "mobile-booking-companion-concept",
    title: "Service Booking Mobile App Concept",
    category: "Mobile",
    summary:
      "[Placeholder Case Study] Cross-platform mobile booking experience with real-time slot updates and automated reminders.",
    challenge:
      "Local service businesses need a simple mobile flow that reduces no-shows and manual scheduling.",
    solution:
      "Prototyped an intuitive 3-tap booking UI with calendar sync and automated notification triggers.",
    techStack: ["React Native", "TypeScript", "Firebase", "Cloud Functions"],
    featured: false,
    isPlaceholder: true,
  },
];

export function getProjectBySlug(slug: string): ProjectItem | undefined {
  return projectsData.find((p) => p.slug === slug);
}
