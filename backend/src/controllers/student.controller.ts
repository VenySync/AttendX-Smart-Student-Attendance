import type { Request, Response } from "express";
import { db } from "../prisma/db.js";
import { isValidEmail, isValidPassword, sanitizeName } from "../utils/validation.js";
import bcrypt from "bcrypt";

const BCRYPT_ROUNDS = 12;

// ── createStudent ─────────────────────────────────────────────────────────────
/**
 * POST /api/students
 * ADMIN only.
 *
 * Creates a User account (role=STUDENT) and a linked Student profile in one
 * operation. The student's login credentials are name + email + password.
 */
export async function createStudent(req: Request, res: Response): Promise<void> {
  const { name, email, password, registerNo, department, year, section, phoneNumber } =
    req.body as {
      name?: string;
      email?: string;
      password?: string;
      registerNo?: string;
      department?: string;
      year?: number;
      section?: string;
      phoneNumber?: string;
    };

  // ── Required fields ────────────────────────────────────────────────────
  if (!name || !email || !password || !registerNo || !department || !year) {
    res.status(400).json({
      status: "error",
      message: "Required fields: name, email, password, registerNo, department, year",
    });
    return;
  }

  const cleanName = sanitizeName(name);
  if (!cleanName) {
    res.status(400).json({ status: "error", message: "Name must not be blank" });
    return;
  }

  if (!isValidEmail(email)) {
    res.status(400).json({ status: "error", message: "Invalid email address" });
    return;
  }

  if (!isValidPassword(password)) {
    res.status(400).json({
      status: "error",
      message: "Password must be at least 8 characters with uppercase, lowercase and a digit",
    });
    return;
  }

  const yearNum = Number(year);
  if (!Number.isInteger(yearNum) || yearNum < 1 || yearNum > 5) {
    res.status(400).json({ status: "error", message: "Year must be an integer between 1 and 5" });
    return;
  }

  const normalizedEmail = email.trim().toLowerCase();
  const cleanRegisterNo = registerNo.trim().toUpperCase();

  // ── Duplicate checks ───────────────────────────────────────────────────
  const existingUser = await db.orm.public.User
    .where((u) => u.email.eq(normalizedEmail))
    .select("id")
    .first();
  if (existingUser) {
    res.status(409).json({ status: "error", message: "A user with this email already exists" });
    return;
  }

  const existingStudent = await db.orm.public.Student
    .where((s) => s.registerNo.eq(cleanRegisterNo))
    .select("id")
    .first();
  if (existingStudent) {
    res.status(409).json({ status: "error", message: "A student with this register number already exists" });
    return;
  }

  // ── Create User then Student ───────────────────────────────────────────
  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

  const user = await db.orm.public.User
    .select("id", "name", "email", "role", "isActive", "createdAt")
    .create({ name: cleanName, email: normalizedEmail, passwordHash, role: "STUDENT" });

  const student = await db.orm.public.Student
    .select("id", "registerNo", "department", "year", "section", "phoneNumber", "userId", "createdAt")
    .create({
      registerNo: cleanRegisterNo,
      department: department.trim(),
      year: yearNum,
      section: section?.trim() ?? null,
      phoneNumber: phoneNumber?.trim() ?? null,
      userId: user.id,
    });

  res.status(201).json({
    status: "success",
    message: "Student created successfully",
    data: {
      student: {
        id: student.id,
        registerNo: student.registerNo,
        department: student.department,
        year: student.year,
        section: student.section,
        phoneNumber: student.phoneNumber,
        createdAt: student.createdAt,
        user: { id: user.id, name: user.name, email: user.email, role: user.role },
      },
    },
  });
}

// ── getAllStudents ─────────────────────────────────────────────────────────────
/**
 * GET /api/students
 * ADMIN only.
 * Supports optional ?search= query to filter by name or registerNo.
 */
export async function getAllStudents(req: Request, res: Response): Promise<void> {
  const search = typeof req.query.search === "string" ? req.query.search.trim() : "";

  // Fetch all students with their user info included
  const students = await db.orm.public.Student
    .select("id", "registerNo", "department", "year", "section", "phoneNumber", "userId", "createdAt")
    .include("user", (u) => u.select("id", "name", "email", "role", "isActive"))
    .orderBy((s) => s.createdAt.desc())
    .all();

  // Filter in JS if search provided (Prisma 8 cross-model where not trivial)
  const filtered = search
    ? students.filter(
        (s) =>
          (s.user?.name ?? "").toLowerCase().includes(search.toLowerCase()) ||
          s.registerNo.toLowerCase().includes(search.toLowerCase())
      )
    : students;

  res.status(200).json({
    status: "success",
    data: { students: filtered, total: filtered.length },
  });
}

// ── getStudentById ────────────────────────────────────────────────────────────
/**
 * GET /api/students/:id
 * ADMIN only.
 */
export async function getStudentById(req: Request, res: Response): Promise<void> {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    res.status(400).json({ status: "error", message: "Invalid student ID" });
    return;
  }

  const student = await db.orm.public.Student
    .where((s) => s.id.eq(id))
    .select("id", "registerNo", "department", "year", "section", "phoneNumber", "userId", "createdAt")
    .include("user", (u) => u.select("id", "name", "email", "role", "isActive", "createdAt"))
    .first();

  if (!student) {
    res.status(404).json({ status: "error", message: "Student not found" });
    return;
  }

  res.status(200).json({ status: "success", data: { student } });
}

// ── updateStudent ─────────────────────────────────────────────────────────────
/**
 * PATCH /api/students/:id
 * ADMIN only. Updates Student profile fields and optionally the User name.
 */
export async function updateStudent(req: Request, res: Response): Promise<void> {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    res.status(400).json({ status: "error", message: "Invalid student ID" });
    return;
  }

  const existing = await db.orm.public.Student
    .where((s) => s.id.eq(id))
    .select("id", "registerNo", "userId")
    .first();

  if (!existing) {
    res.status(404).json({ status: "error", message: "Student not found" });
    return;
  }

  const { name, department, year, section, phoneNumber } = req.body as {
    name?: string;
    department?: string;
    year?: number;
    section?: string;
    phoneNumber?: string;
  };

  // Update User name if provided
  if (name !== undefined) {
    const cleanName = sanitizeName(name);
    if (!cleanName) {
      res.status(400).json({ status: "error", message: "Name must not be blank" });
      return;
    }
    await db.orm.public.User
      .where((u) => u.id.eq(existing.userId))
      .update({ name: cleanName });
  }

  // Validate year if provided
  if (year !== undefined) {
    const yearNum = Number(year);
    if (!Number.isInteger(yearNum) || yearNum < 1 || yearNum > 5) {
      res.status(400).json({ status: "error", message: "Year must be between 1 and 5" });
      return;
    }
  }

  // Update Student fields — only send fields that were provided
  const hasStudentUpdate = department !== undefined || year !== undefined || section !== undefined || phoneNumber !== undefined;
  if (hasStudentUpdate) {
    const patch: {
      department?: string;
      year?: number;
      section?: string | null;
      phoneNumber?: string | null;
    } = {};
    if (department !== undefined) patch.department = department.trim();
    if (year !== undefined) patch.year = Number(year);
    if (section !== undefined) patch.section = section.trim() || null;
    if (phoneNumber !== undefined) patch.phoneNumber = phoneNumber.trim() || null;

    await db.orm.public.Student
      .where((s) => s.id.eq(id))
      .update(patch);
  }

  // Fetch updated record
  const updated = await db.orm.public.Student
    .where((s) => s.id.eq(id))
    .select("id", "registerNo", "department", "year", "section", "phoneNumber", "userId", "createdAt")
    .include("user", (u) => u.select("id", "name", "email", "role", "isActive"))
    .first();

  res.status(200).json({
    status: "success",
    message: "Student updated successfully",
    data: { student: updated },
  });
}

// ── deleteStudent ─────────────────────────────────────────────────────────────
/**
 * DELETE /api/students/:id
 * ADMIN only.
 * Deletes the Student record. Cascades to GroupMember and Attendance.
 * Also deletes the linked User account.
 */
export async function deleteStudent(req: Request, res: Response): Promise<void> {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    res.status(400).json({ status: "error", message: "Invalid student ID" });
    return;
  }

  const existing = await db.orm.public.Student
    .where((s) => s.id.eq(id))
    .select("id", "userId", "registerNo")
    .first();

  if (!existing) {
    res.status(404).json({ status: "error", message: "Student not found" });
    return;
  }

  // Deleting User cascades to Student (schema: onDelete: Cascade)
  await db.orm.public.User
    .where((u) => u.id.eq(existing.userId))
    .delete();

  res.status(200).json({
    status: "success",
    message: `Student ${existing.registerNo} deleted successfully`,
  });
}
