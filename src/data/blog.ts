import { BlogPost } from "@/types";

export const blogPostsData: BlogPost[] = [
  {
    slug: "practical-ai-automation-for-small-businesses",
    title: "Practical AI Automation for Small Businesses in 2026",
    excerpt:
      "How startups and small teams can automate lead capture, customer FAQs, and internal reporting without enterprise budgets.",
    content: [
      "Artificial intelligence is no longer reserved for large enterprises. Small businesses can now deploy targeted automations that save hours every week—starting with enquiry triage, appointment reminders, and document summaries.",
      "The key is starting with a clear bottleneck rather than adding AI for its own sake. When an enquiry arrives, a well-designed workflow can validate the input, categorize the service interest, notify your team immediately, and log the lead in a structured dashboard.",
      "At NexNikk, we build AI systems with security first: API keys stay strictly on the server inside Cloud Functions, rate limits prevent abuse, and human oversight remains front and center.",
    ],
    tags: ["AI Automation", "Small Business", "Workflows"],
    publishedAt: "2026-12-10",
    readTime: "4 min read",
  },
  {
    slug: "why-performance-matters-for-3d-websites",
    title: "Designing 3D Websites That Still Score 90+ on Lighthouse",
    excerpt:
      "Interactive Three.js scenes look incredible—here is how we lazy-load WebGL, lighten mobile scenes, and respect reduced motion.",
    content: [
      "3D web graphics can transform a brand's first impression, but heavy bundles and unoptimized shaders can hurt mobile load times and accessibility.",
      "Our approach at NexNikk is progressive enhancement: render crisp typography and layout immediately, lazy-load the Three.js canvas only when needed, reduce particle counts on mobile viewports, and automatically fall back to a clean static visual when WebGL is unavailable or reduced motion is enabled.",
    ],
    tags: ["3D Web", "Three.js", "Performance"],
    publishedAt: "2026-12-04",
    readTime: "3 min read",
  },
  {
    slug: "from-idea-to-launch-nexnikk-process",
    title: "From Idea to Launch: How NexNikk Builds Digital Products",
    excerpt:
      "A transparent look at our 4-stage delivery process—Discovery, Design, Engineering, and Launch.",
    content: [
      "Great software and brand design happen when strategy, aesthetics, and engineering move together. Every NexNikk project follows four clear milestones: Discovery & Scope, UI/UX & Brand System, Full-Stack & AI Build, and Testing & Launch.",
      "Through our dedicated Client Portal, you never have to guess where your project stands—you can check milestone progress, exchange messages, and download deliverables in one place.",
    ],
    tags: ["Process", "UI/UX", "Engineering"],
    publishedAt: "2026-11-28",
    readTime: "3 min read",
  },
];

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return blogPostsData.find((p) => p.slug === slug);
}
