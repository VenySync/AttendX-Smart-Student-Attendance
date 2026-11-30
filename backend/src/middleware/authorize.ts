import type { Request, Response, NextFunction } from "express";
import type { UserRole } from "../types/auth.types.js";

/**
 * authorize — Role-based authorization middleware factory.
 *
 * Usage:
 *   router.get('/admin-only', authenticate, authorize('ADMIN'), handler)
 *   router.get('/leaders',    authenticate, authorize('ADMIN', 'GROUP_LEADER'), handler)
 *
 * - Must be used AFTER the authenticate middleware (req.user must exist).
 * - Rejects with 401 if the token is not present (authenticate failed).
 * - Rejects with 403 if the user's role is not in the allowed list.
 * - The role is always read from the verified JWT payload (req.user.role),
 *   NEVER from the request body, params, or query string.
 */
export function authorize(...allowedRoles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        status: "error",
        message: "Authentication required",
      });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        status: "error",
        message: `Access denied. Required role: ${allowedRoles.join(" or ")}`,
      });
      return;
    }

    next();
  };
}

// ── Convenience role guards ────────────────────────────────────────────────────

/** Allows only ADMIN. */
export const adminOnly = authorize("ADMIN");

/** Allows ADMIN and GROUP_LEADER. */
export const leaderOrAdmin = authorize("ADMIN", "GROUP_LEADER");

/** Allows all authenticated users (ADMIN, GROUP_LEADER, STUDENT). */
export const anyRole = authorize("ADMIN", "GROUP_LEADER", "STUDENT");
