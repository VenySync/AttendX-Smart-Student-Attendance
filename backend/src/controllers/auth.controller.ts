import type { Request, Response } from "express";
import bcrypt from "bcrypt";
import { db } from "../prisma/db.js";
import { signToken } from "../utils/jwt.js";
import { isValidEmail, isValidPassword, sanitizeName } from "../utils/validation.js";
import type { UserRole, SafeUser, JwtPayload } from "../types/auth.types.js";

const BCRYPT_ROUNDS = 12;

/** Roles a user may self-register as. ADMIN is excluded intentionally. */
const ALLOWED_REGISTER_ROLES: UserRole[] = ["GROUP_LEADER", "STUDENT"];

// ── register ──────────────────────────────────────────────────────────────────
/**
 * POST /api/auth/register
 *
 * Validates input, checks for duplicate email, hashes the password with
 * bcrypt, creates the User record in PostgreSQL, and returns the safe user
 * object (no passwordHash).
 */
export async function register(req: Request, res: Response): Promise<void> {
  const { name, email, password, role } = req.body as {
    name?: string;
    email?: string;
    password?: string;
    role?: string;
  };

  // ── Field presence ──────────────────────────────────────────────────────
  if (!name || !email || !password || !role) {
    res.status(400).json({
      status: "error",
      message: "All fields are required: name, email, password, role",
    });
    return;
  }

  // ── Name ────────────────────────────────────────────────────────────────
  const cleanName = sanitizeName(name);
  if (!cleanName) {
    res.status(400).json({ status: "error", message: "Name must not be blank" });
    return;
  }

  // ── Email ────────────────────────────────────────────────────────────────
  if (!isValidEmail(email)) {
    res.status(400).json({ status: "error", message: "Invalid email address" });
    return;
  }

  // ── Password ─────────────────────────────────────────────────────────────
  if (!isValidPassword(password)) {
    res.status(400).json({
      status: "error",
      message:
        "Password must be at least 8 characters and contain uppercase, lowercase, and a digit",
    });
    return;
  }

  // ── Role — ADMIN self-registration is forbidden ──────────────────────────
  if (!ALLOWED_REGISTER_ROLES.includes(role as UserRole)) {
    res.status(400).json({
      status: "error",
      message: `Role must be one of: ${ALLOWED_REGISTER_ROLES.join(", ")}`,
    });
    return;
  }

  const normalizedEmail = email.trim().toLowerCase();

  // ── Duplicate email ──────────────────────────────────────────────────────
  const existing = await db.orm.public.User
    .where((u) => u.email.eq(normalizedEmail))
    .select("id")
    .first();

  if (existing) {
    res.status(409).json({
      status: "error",
      message: "An account with this email already exists",
    });
    return;
  }

  // ── Hash password ────────────────────────────────────────────────────────
  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

  // ── Create user record ───────────────────────────────────────────────────
  const user = await db.orm.public.User
    .select("id", "name", "email", "role", "isActive", "createdAt")
    .create({
      name: cleanName,
      email: normalizedEmail,
      passwordHash,
      role: role as UserRole,
    });

  const safeUser: SafeUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role as UserRole,
    isActive: user.isActive,
    createdAt: user.createdAt,
  };

  res.status(201).json({
    status: "success",
    message: "Account created successfully",
    data: { user: safeUser },
  });
}

// ── login ─────────────────────────────────────────────────────────────────────
/**
 * POST /api/auth/login
 *
 * Finds the user by email, compares the password with bcrypt, signs a JWT,
 * and returns the safe user object + token. Uses a single generic error
 * message for wrong email or wrong password to prevent user enumeration.
 */
export async function login(req: Request, res: Response): Promise<void> {
  const { email, password } = req.body as {
    email?: string;
    password?: string;
  };

  if (!email || !password) {
    res.status(400).json({
      status: "error",
      message: "Email and password are required",
    });
    return;
  }

  if (!isValidEmail(email)) {
    res.status(400).json({ status: "error", message: "Invalid email address" });
    return;
  }

  const normalizedEmail = email.trim().toLowerCase();

  // Fetch the user including passwordHash — it is NOT sent back to the client
  const user = await db.orm.public.User
    .where((u) => u.email.eq(normalizedEmail))
    .select("id", "name", "email", "role", "passwordHash", "isActive", "createdAt")
    .first();

  // Generic message — do not reveal which field was wrong (prevents enumeration)
  const INVALID_MSG = "Invalid email or password";

  if (!user) {
    res.status(401).json({ status: "error", message: INVALID_MSG });
    return;
  }

  if (!user.isActive) {
    res.status(403).json({
      status: "error",
      message: "This account has been deactivated. Contact your administrator.",
    });
    return;
  }

  // ── bcrypt comparison ────────────────────────────────────────────────────
  const passwordMatch = await bcrypt.compare(password, user.passwordHash);
  if (!passwordMatch) {
    res.status(401).json({ status: "error", message: INVALID_MSG });
    return;
  }

  // ── Sign JWT ─────────────────────────────────────────────────────────────
  const payload: Omit<JwtPayload, "iat" | "exp"> = {
    userId: user.id,
    email: user.email,
    role: user.role as UserRole,
  };
  const token = signToken(payload);

  const safeUser: SafeUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role as UserRole,
    isActive: user.isActive,
    createdAt: user.createdAt,
  };

  res.status(200).json({
    status: "success",
    message: "Login successful",
    data: {
      user: safeUser,
      token,
      expiresIn: process.env.JWT_EXPIRES_IN ?? "7d",
    },
  });
}

// ── getMe ─────────────────────────────────────────────────────────────────────
/**
 * GET /api/auth/me
 *
 * Returns the authenticated user's profile from the database.
 * Requires authenticate middleware — reads userId from req.user (JWT payload),
 * never from the request body.
 */
export async function getMe(req: Request, res: Response): Promise<void> {
  // req.user is populated by the authenticate middleware
  const jwtUser = req.user!;

  const user = await db.orm.public.User
    .where((u) => u.id.eq(jwtUser.userId))
    .select("id", "name", "email", "role", "isActive", "createdAt")
    .first();

  if (!user) {
    res.status(404).json({ status: "error", message: "User not found" });
    return;
  }

  const safeUser: SafeUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role as UserRole,
    isActive: user.isActive,
    createdAt: user.createdAt,
  };

  res.status(200).json({
    status: "success",
    data: { user: safeUser },
  });
}
