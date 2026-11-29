export type Role = "owner" | "student";

export type TaskStatus =
  | "OPEN"
  | "CLAIMED"
  | "SUBMITTED"
  | "REVISION_REQUESTED"
  | "CONFIRMED"
  | "CANCELLED";

export interface Profile {
  id: string;
  role: Role;
  name: string;
  businessName?: string;
  businessType?: string;
  campus?: string;
  year?: number;
  campusEmailVerified?: boolean; // simulated in the prototype
  avatar: string; // initials
}

export interface TemplateField {
  key: string;
  label: string;
  kind: "text" | "textarea" | "select";
  placeholder?: string;
  options?: string[];
  required?: boolean;
}

export interface Criterion {
  id: string;
  text: string; // may contain {placeholders} filled from owner inputs
  required: boolean;
}

export interface TaskTemplate {
  id: string;
  code: string; // T1..T5
  title: string;
  short: string;
  fields: TemplateField[];
  deliverables: string[];
  criteria: Criterion[];
  minFee: number;
  estHours: [number, number];
  defaultDeadlineDays: number;
  sampleFiles: string[];
}

export interface Brief {
  title: string;
  summary: string;
  deliverables: string[];
  criteria: Criterion[];
  fee: number;
  deadline: string; // ISO date
}

export interface Submission {
  id: string;
  files: string[];
  note: string;
  version: number;
  createdAt: string;
}

export interface Review {
  submissionId: string;
  checked: Record<string, boolean>;
  decision: "CONFIRM" | "REVISE";
  comment?: string;
  createdAt: string;
}

export interface Task {
  id: string;
  ownerId: string;
  templateId: string;
  inputs: Record<string, string>;
  brief: Brief;
  status: TaskStatus;
  studentId?: string;
  claimedAt?: string;
  submissions: Submission[];
  reviews: Review[];
  revisionCount: number;
  paid: boolean;
  proofSlug?: string;
  createdAt: string;
  isSeed?: boolean;
}

export interface ProofCard {
  slug: string;
  taskId: string;
  studentId: string;
  ownerId: string;
  showBusinessName: boolean;
  templateTitle: string;
  briefTitle: string;
  criteria: { text: string; required: boolean; met: boolean }[];
  files: string[];
  feeBand: string;
  confirmedAt: string;
}
