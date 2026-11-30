// ── Shared frontend types ─────────────────────────────────────────────────────

export type UserRole = "ADMIN" | "GROUP_LEADER" | "STUDENT";

export interface SafeUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
}

export interface Student {
  id: number;
  registerNo: string;
  department: string;
  year: number;
  section: string | null;
  phoneNumber: string | null;
  userId: number;
  createdAt: string;
  user: {
    id: number;
    name: string;
    email: string;
    role: string;
    isActive: boolean;
  };
}

export interface TeamMember {
  id: number;
  isActive: boolean;
  joinedAt: string;
  student: {
    id: number;
    registerNo: string;
    department: string;
    year: number;
    section: string | null;
    user: {
      id: number;
      name: string;
      email: string;
    };
  };
}

export interface Team {
  id: number;
  name: string;
  description: string | null;
  batchYear: number;
  department: string;
  isActive: boolean;
  leaderId: number;
  createdAt: string;
  leader: {
    id: number;
    name: string;
    email: string;
  };
  members?: TeamMember[] | number;
}

export interface ApiResponse<T> {
  status: "success" | "error";
  message?: string;
  data?: T;
}

// ── Phase 05 ──────────────────────────────────────────────────────────────────

export type AbstractStatus = "PENDING" | "APPROVED" | "REJECTED" | "REVISION_REQUESTED";

export interface Abstract {
  id: number;
  title: string;
  content: string;
  fileUrl: string | null;
  version: number;
  status: AbstractStatus;
  reviewNote: string | null;
  projectId: number;
  submittedAt: string;
}

export interface Project {
  id: number;
  title: string;
  description: string | null;
  domain: string | null;
  groupId: number;
  startDate: string | null;
  endDate: string | null;
  isCompleted: boolean;
  createdAt: string;
  group?: {
    id: number;
    name: string;
    department: string;
    batchYear: number;
    isActive?: boolean;
    leaderId?: number;
    leader?: { id: number; name: string; email: string };
  };
  abstracts?: Abstract[];
}
