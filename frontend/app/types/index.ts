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
