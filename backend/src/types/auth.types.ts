// ── Auth types shared across routes, middleware, and services ─────────────────

export type UserRole = "ADMIN" | "GROUP_LEADER" | "STUDENT";

/** Safe user object returned to clients — never includes passwordHash. */
export interface SafeUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  createdAt: Date;
}

/** JWT payload stored inside the token. */
export interface JwtPayload {
  userId: number;
  email: string;
  role: UserRole;
  iat?: number;
  exp?: number;
}

/** Extends Express Request to carry the authenticated user after token verification. */
export interface AuthenticatedRequest extends Express.Request {
  user: JwtPayload;
}
