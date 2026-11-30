import type { Request, Response, NextFunction } from "express";
import { verifyToken } from "../utils/jwt.js";
import type { JwtPayload } from "../types/auth.types.js";

// Extend Express Request to carry the decoded JWT payload
declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

/**
 * authenticate — JWT authentication middleware.
 *
 * Reads the Bearer token from the Authorization header, verifies it,
 * and attaches the decoded payload to req.user.
 *
 * Rejects with 401 if:
 *  - Authorization header is absent
 *  - Token format is not "Bearer <token>"
 *  - Token is invalid, expired, or tampered
 *
 * Never trusts the role or userId supplied in the request body.
 */
export function authenticate(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({
      status: "error",
      message: "Authorization token is required",
    });
    return;
  }

  const token = authHeader.split(" ")[1];

  if (!token || token.trim() === "") {
    res.status(401).json({
      status: "error",
      message: "Authorization token is missing",
    });
    return;
  }

  const payload = verifyToken(token);

  if (!payload) {
    res.status(401).json({
      status: "error",
      message: "Invalid or expired token",
    });
    return;
  }

  // Attach the verified payload — downstream handlers read from req.user,
  // never from req.body, so the role cannot be spoofed by the client.
  req.user = payload;
  next();
}
