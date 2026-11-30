import jwt from "jsonwebtoken";
import type { JwtPayload } from "../types/auth.types.js";

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN ?? "7d";

function getSecret(): string {
  if (!JWT_SECRET || JWT_SECRET.trim().length < 32) {
    throw new Error(
      "JWT_SECRET is missing or too short (minimum 32 characters). Set it in backend/.env"
    );
  }
  return JWT_SECRET;
}

/** Sign a JWT token from a payload. Throws if JWT_SECRET is not configured. */
export function signToken(payload: Omit<JwtPayload, "iat" | "exp">): string {
  return jwt.sign(payload, getSecret(), {
    expiresIn: JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"],
  });
}

/** Verify and decode a JWT token. Returns null if invalid or expired. */
export function verifyToken(token: string): JwtPayload | null {
  try {
    return jwt.verify(token, getSecret()) as JwtPayload;
  } catch {
    return null;
  }
}
