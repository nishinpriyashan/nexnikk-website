export const PROJECT_STAGES = [
  "Submitted",
  "Reviewing",
  "Quoted",
  "Approved",
  "In Development",
  "Testing",
  "Awaiting Payment",
  "Completed",
] as const;

export type ProjectStage = (typeof PROJECT_STAGES)[number];

export const STAGE_PROGRESS_MAP: Record<ProjectStage, number> = {
  Submitted: 10,
  Reviewing: 20,
  Quoted: 35,
  Approved: 45,
  "In Development": 65,
  Testing: 85,
  "Awaiting Payment": 95,
  Completed: 100,
};

export interface ProjectMilestone {
  title: string;
  done: boolean;
  dueDate?: string;
}

export interface ProjectHistoryEntry {
  stage: string;
  note: string;
  at: string;
  by: string;
}

export interface ProjectAttachment {
  name: string;
  url: string;
  storagePath: string;
  size: number;
}

export interface LLMProjectDetails {
  useCase: string;
  dataSource: string;
  languages: string;
  privacyNeeds: string;
}

export interface ProjectRequestDetails {
  projectType: string;
  goals: string;
  features: string;
  targetUsers: string;
  platforms: string[];
  budget: string;
  deadline: string;
  referenceLinks: string;
  attachments?: ProjectAttachment[];
  llmDetails?: LLMProjectDetails;
}

export interface ClientProject {
  id: string;
  clientId: string;
  clientEmail?: string;
  clientName?: string;
  title: string;
  serviceSlug?: string;
  status: ProjectStage;
  progressPercent: number;
  nextMilestone?: string;
  milestones?: ProjectMilestone[];
  history?: ProjectHistoryEntry[];
  requestDetails?: ProjectRequestDetails;
  unreadByClient?: number;
  unreadByAdmin?: number;
  quoteAmount?: number;
  quoteCurrency?: string;
  quoteDueDate?: string;
}

export interface ProjectMessage {
  id: string;
  senderId: string;
  senderRole: "client" | "admin";
  text: string;
  attachmentUrl?: string;
  attachmentName?: string;
  attachmentType?: string;
  createdAt?: unknown;
}

export interface ProjectFile {
  id: string;
  name: string;
  downloadUrl?: string;
  storagePath: string;
  size?: number;
  category?: "client_upload" | "deliverable";
  uploadedBy: string;
  createdAt?: unknown;
}

export interface PortalNotification {
  id: string;
  userId: string;
  title: string;
  body: string;
  type: "status" | "message" | "quote" | "payment" | "review";
  projectId?: string;
  read: boolean;
  createdAt?: unknown;
}

export interface UserProfile {
  role: "admin" | "client";
  displayName: string;
  email: string;
  phone?: string;
  company?: string;
}

export type PaymentPhase = "advance" | "final";
export type PaymentStatus = "Unpaid" | "Under Review" | "Confirmed" | "Rejected";

export interface BankDetails {
  bankName: string;
  accountHolder: string;
  accountNumber: string;
  routingOrSwift: string;
  instructions?: string;
}

export interface PaymentInvoice {
  id: string;
  projectId: string;
  projectTitle: string;
  clientId: string;
  clientEmail: string;
  clientName?: string;
  phase: PaymentPhase;
  amount: number;
  currency: string;
  dueDate: string;
  notes?: string;
  bankDetails?: BankDetails;
  status: PaymentStatus;
  rejectionReason?: string;
  receiptUrl?: string;
  receiptName?: string;
  receiptStoragePath?: string;
  uploadedAt?: string;
  confirmedAt?: string;
  createdAt?: unknown;
}

export type ReviewStatus = "pending" | "approved" | "rejected";

export interface ClientReview {
  id: string;
  projectId: string;
  projectTitle: string;
  clientId: string;
  authorName: string;
  showNamePublicly: boolean;
  rating: number;
  comment: string;
  status: ReviewStatus;
  rejectionReason?: string;
  createdAt?: unknown;
}
