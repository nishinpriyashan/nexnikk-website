import type { TechBrandKey } from "@/components/ui/TechLogo";

export type ServiceCategory = "software" | "engineering" | "ai" | "design" | "growth";

export interface ServiceItem {
  slug: string;
  title: string;
  shortDesc: string;
  fullDesc: string;
  category: ServiceCategory;
  iconName: string;
  deliverables: string[];
  idealFor: string;
  accentColor: "blue" | "violet" | "cyan";
  techBrands?: TechBrandKey[];
  isSoftwarePillar?: boolean;
}

export interface ProjectItem {
  slug: string;
  title: string;
  category: "Web & Software" | "AI & Automation" | "Brand & UI/UX" | "Mobile";
  summary: string;
  challenge: string;
  solution: string;
  techStack: string[];
  featured: boolean;
  isPlaceholder: boolean;
}

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  content: string[];
  tags: string[];
  publishedAt: string;
  readTime: string;
}

export interface TestimonialItem {
  id: string;
  authorName: string;
  roleOrCompany: string;
  quote: string;
  isPlaceholder: boolean;
}

export interface EnquiryPayload {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  serviceInterest: string;
  budgetRange: string;
  message: string;
  honeypot?: string;
}
