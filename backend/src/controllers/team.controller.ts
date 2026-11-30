import type { Request, Response } from "express";
import { db } from "../prisma/db.js";

// ── createTeam ────────────────────────────────────────────────────────────────
/**
 * POST /api/teams
 * ADMIN only.
 *
 * Creates a Group (team). The leaderId must reference a User with
 * GROUP_LEADER role.
 */
export async function createTeam(req: Request, res: Response): Promise<void> {
  const { name, description, batchYear, department, leaderId } = req.body as {
    name?: string;
    description?: string;
    batchYear?: number;
    department?: string;
    leaderId?: number;
  };

  if (!name || !batchYear || !department || !leaderId) {
    res.status(400).json({
      status: "error",
      message: "Required fields: name, batchYear, department, leaderId",
    });
    return;
  }

  const batchYearNum = Number(batchYear);
  if (!Number.isInteger(batchYearNum) || batchYearNum < 2000 || batchYearNum > 2100) {
    res.status(400).json({ status: "error", message: "Invalid batchYear" });
    return;
  }

  const leaderIdNum = Number(leaderId);

  // ── Verify leader exists and has GROUP_LEADER role ─────────────────────
  const leader = await db.orm.public.User
    .where((u) => u.id.eq(leaderIdNum))
    .select("id", "name", "role")
    .first();

  if (!leader) {
    res.status(404).json({ status: "error", message: "Leader user not found" });
    return;
  }
  if (leader.role !== "GROUP_LEADER") {
    res.status(400).json({
      status: "error",
      message: "The assigned leader must have the GROUP_LEADER role",
    });
    return;
  }

  // ── Duplicate team name + department + batchYear ───────────────────────
  const cleanName = name.trim();
  const cleanDept = department.trim();

  const existing = await db.orm.public.Group
    .where((g) => g.name.eq(cleanName))
    .where((g) => g.department.eq(cleanDept))
    .where((g) => g.batchYear.eq(batchYearNum))
    .select("id")
    .first();

  if (existing) {
    res.status(409).json({
      status: "error",
      message: "A team with this name, department and batch year already exists",
    });
    return;
  }

  const team = await db.orm.public.Group
    .select("id", "name", "description", "batchYear", "department", "isActive", "leaderId", "createdAt")
    .create({
      name: cleanName,
      description: description?.trim() ?? null,
      batchYear: batchYearNum,
      department: cleanDept,
      leaderId: leaderIdNum,
    });

  res.status(201).json({
    status: "success",
    message: "Team created successfully",
    data: { team },
  });
}

// ── getAllTeams ────────────────────────────────────────────────────────────────
/**
 * GET /api/teams
 * ADMIN only. Returns all teams with leader info and member count.
 */
export async function getAllTeams(req: Request, res: Response): Promise<void> {
  const teams = await db.orm.public.Group
    .select("id", "name", "description", "batchYear", "department", "isActive", "leaderId", "createdAt")
    .include("leader", (l) => l.select("id", "name", "email"))
    .include("members", (m) => m.where((gm) => gm.isActive.eq(true)).count())
    .orderBy((g) => g.createdAt.desc())
    .all();

  res.status(200).json({
    status: "success",
    data: { teams, total: teams.length },
  });
}

// ── getTeamById ───────────────────────────────────────────────────────────────
/**
 * GET /api/teams/:id
 * ADMIN, GROUP_LEADER (own team), STUDENT (own team).
 */
export async function getTeamById(req: Request, res: Response): Promise<void> {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    res.status(400).json({ status: "error", message: "Invalid team ID" });
    return;
  }

  const team = await db.orm.public.Group
    .where((g) => g.id.eq(id))
    .select("id", "name", "description", "batchYear", "department", "isActive", "leaderId", "createdAt")
    .include("leader", (l) => l.select("id", "name", "email", "role"))
    .include("members", (m) =>
      m
        .where((gm) => gm.isActive.eq(true))
        .select("id", "isActive", "joinedAt")
        .include("student", (s) =>
          s
            .select("id", "registerNo", "department", "year", "section")
            .include("user", (u) => u.select("id", "name", "email"))
        )
    )
    .first();

  if (!team) {
    res.status(404).json({ status: "error", message: "Team not found" });
    return;
  }

  // Role-based access check — GROUP_LEADER can only see their own team
  const reqUser = req.user!;
  if (reqUser.role === "GROUP_LEADER" && team.leaderId !== reqUser.userId) {
    res.status(403).json({ status: "error", message: "Access denied. You can only view your assigned team." });
    return;
  }

  // STUDENT can only see their own team
  if (reqUser.role === "STUDENT") {
    const student = await db.orm.public.Student
      .where((s) => s.userId.eq(reqUser.userId))
      .select("id")
      .first();

    if (student) {
      const membership = await db.orm.public.GroupMember
        .where((gm) => gm.groupId.eq(id))
        .where((gm) => gm.studentId.eq(student.id))
        .where((gm) => gm.isActive.eq(true))
        .select("id")
        .first();
      if (!membership) {
        res.status(403).json({ status: "error", message: "Access denied. You are not a member of this team." });
        return;
      }
    }
  }

  res.status(200).json({ status: "success", data: { team } });
}

// ── updateTeam ────────────────────────────────────────────────────────────────
/**
 * PATCH /api/teams/:id
 * ADMIN only.
 */
export async function updateTeam(req: Request, res: Response): Promise<void> {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    res.status(400).json({ status: "error", message: "Invalid team ID" });
    return;
  }

  const existing = await db.orm.public.Group
    .where((g) => g.id.eq(id))
    .select("id", "name")
    .first();

  if (!existing) {
    res.status(404).json({ status: "error", message: "Team not found" });
    return;
  }

  const { name, description, batchYear, department, leaderId, isActive } = req.body as {
    name?: string;
    description?: string;
    batchYear?: number;
    department?: string;
    leaderId?: number;
    isActive?: boolean;
  };

  // Validate new leader if provided
  if (leaderId !== undefined) {
    const leader = await db.orm.public.User
      .where((u) => u.id.eq(Number(leaderId)))
      .select("id", "role")
      .first();
    if (!leader) {
      res.status(404).json({ status: "error", message: "Leader user not found" });
      return;
    }
    if (leader.role !== "GROUP_LEADER") {
      res.status(400).json({ status: "error", message: "The assigned leader must have GROUP_LEADER role" });
      return;
    }
  }

  const patch: {
    name?: string;
    description?: string | null;
    batchYear?: number;
    department?: string;
    leaderId?: number;
    isActive?: boolean;
  } = {};

  if (name !== undefined) patch.name = name.trim();
  if (description !== undefined) patch.description = description.trim() || null;
  if (batchYear !== undefined) patch.batchYear = Number(batchYear);
  if (department !== undefined) patch.department = department.trim();
  if (leaderId !== undefined) patch.leaderId = Number(leaderId);
  if (isActive !== undefined) patch.isActive = Boolean(isActive);

  await db.orm.public.Group
    .where((g) => g.id.eq(id))
    .update(patch);

  const updated = await db.orm.public.Group
    .where((g) => g.id.eq(id))
    .select("id", "name", "description", "batchYear", "department", "isActive", "leaderId", "createdAt")
    .include("leader", (l) => l.select("id", "name", "email"))
    .first();

  res.status(200).json({
    status: "success",
    message: "Team updated successfully",
    data: { team: updated },
  });
}

// ── deleteTeam ────────────────────────────────────────────────────────────────
/**
 * DELETE /api/teams/:id
 * ADMIN only. Cascades to GroupMember and Project.
 */
export async function deleteTeam(req: Request, res: Response): Promise<void> {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    res.status(400).json({ status: "error", message: "Invalid team ID" });
    return;
  }

  const existing = await db.orm.public.Group
    .where((g) => g.id.eq(id))
    .select("id", "name")
    .first();

  if (!existing) {
    res.status(404).json({ status: "error", message: "Team not found" });
    return;
  }

  await db.orm.public.Group
    .where((g) => g.id.eq(id))
    .delete();

  res.status(200).json({
    status: "success",
    message: `Team "${existing.name}" deleted successfully`,
  });
}

// ── addMember ─────────────────────────────────────────────────────────────────
/**
 * POST /api/teams/:id/members
 * ADMIN only. Adds a student to the team.
 * Body: { studentId }
 */
export async function addMember(req: Request, res: Response): Promise<void> {
  const teamId = Number(req.params.id);
  const { studentId } = req.body as { studentId?: number };

  if (!Number.isInteger(teamId) || teamId < 1) {
    res.status(400).json({ status: "error", message: "Invalid team ID" });
    return;
  }
  if (!studentId) {
    res.status(400).json({ status: "error", message: "studentId is required" });
    return;
  }

  const studentIdNum = Number(studentId);

  // Verify team exists
  const team = await db.orm.public.Group
    .where((g) => g.id.eq(teamId))
    .select("id", "name")
    .first();
  if (!team) {
    res.status(404).json({ status: "error", message: "Team not found" });
    return;
  }

  // Verify student exists
  const student = await db.orm.public.Student
    .where((s) => s.id.eq(studentIdNum))
    .select("id", "registerNo")
    .first();
  if (!student) {
    res.status(404).json({ status: "error", message: "Student not found" });
    return;
  }

  // Prevent duplicate membership in this team
  const existing = await db.orm.public.GroupMember
    .where((gm) => gm.groupId.eq(teamId))
    .where((gm) => gm.studentId.eq(studentIdNum))
    .where((gm) => gm.isActive.eq(true))
    .select("id")
    .first();
  if (existing) {
    res.status(409).json({ status: "error", message: "Student is already a member of this team" });
    return;
  }

  // Check if student is already in another active team
  const otherMembership = await db.orm.public.GroupMember
    .where((gm) => gm.studentId.eq(studentIdNum))
    .where((gm) => gm.isActive.eq(true))
    .select("id", "groupId")
    .first();
  if (otherMembership) {
    res.status(409).json({
      status: "error",
      message: "Student is already a member of another team. Remove them first.",
    });
    return;
  }

  const member = await db.orm.public.GroupMember
    .select("id", "groupId", "studentId", "isActive", "joinedAt")
    .create({ groupId: teamId, studentId: studentIdNum });

  res.status(201).json({
    status: "success",
    message: "Student added to team successfully",
    data: { member },
  });
}

// ── removeMember ──────────────────────────────────────────────────────────────
/**
 * DELETE /api/teams/:id/members/:studentId
 * ADMIN only. Soft-removes a student from the team (sets isActive=false).
 */
export async function removeMember(req: Request, res: Response): Promise<void> {
  const teamId = Number(req.params.id);
  const studentId = Number(req.params.studentId);

  if (!Number.isInteger(teamId) || teamId < 1 || !Number.isInteger(studentId) || studentId < 1) {
    res.status(400).json({ status: "error", message: "Invalid team ID or student ID" });
    return;
  }

  const membership = await db.orm.public.GroupMember
    .where((gm) => gm.groupId.eq(teamId))
    .where((gm) => gm.studentId.eq(studentId))
    .where((gm) => gm.isActive.eq(true))
    .select("id")
    .first();

  if (!membership) {
    res.status(404).json({ status: "error", message: "Active membership not found" });
    return;
  }

  await db.orm.public.GroupMember
    .where((gm) => gm.id.eq(membership.id))
    .update({ isActive: false });

  res.status(200).json({
    status: "success",
    message: "Student removed from team successfully",
  });
}

// ── getMyTeam ─────────────────────────────────────────────────────────────────
/**
 * GET /api/teams/my
 * GROUP_LEADER — returns their assigned team with members.
 * STUDENT — returns the team they belong to.
 */
export async function getMyTeam(req: Request, res: Response): Promise<void> {
  const reqUser = req.user!;

  if (reqUser.role === "GROUP_LEADER") {
    const team = await db.orm.public.Group
      .where((g) => g.leaderId.eq(reqUser.userId))
      .select("id", "name", "description", "batchYear", "department", "isActive", "leaderId", "createdAt")
      .include("leader", (l) => l.select("id", "name", "email"))
      .include("members", (m) =>
        m
          .where((gm) => gm.isActive.eq(true))
          .select("id", "joinedAt")
          .include("student", (s) =>
            s
              .select("id", "registerNo", "department", "year", "section")
              .include("user", (u) => u.select("id", "name", "email"))
          )
      )
      .first();

    if (!team) {
      res.status(404).json({ status: "error", message: "No team assigned to you yet" });
      return;
    }

    res.status(200).json({ status: "success", data: { team } });
    return;
  }

  if (reqUser.role === "STUDENT") {
    const student = await db.orm.public.Student
      .where((s) => s.userId.eq(reqUser.userId))
      .select("id", "registerNo", "department", "year", "section")
      .first();

    if (!student) {
      res.status(404).json({ status: "error", message: "Student profile not found" });
      return;
    }

    const membership = await db.orm.public.GroupMember
      .where((gm) => gm.studentId.eq(student.id))
      .where((gm) => gm.isActive.eq(true))
      .select("id", "groupId")
      .first();

    if (!membership) {
      res.status(404).json({ status: "error", message: "You are not assigned to any team yet" });
      return;
    }

    const team = await db.orm.public.Group
      .where((g) => g.id.eq(membership.groupId))
      .select("id", "name", "description", "batchYear", "department", "isActive", "leaderId", "createdAt")
      .include("leader", (l) => l.select("id", "name", "email"))
      .include("members", (m) =>
        m
          .where((gm) => gm.isActive.eq(true))
          .select("id", "joinedAt")
          .include("student", (s) =>
            s
              .select("id", "registerNo", "department", "year", "section")
              .include("user", (u) => u.select("id", "name", "email"))
          )
      )
      .first();

    res.status(200).json({ status: "success", data: { team } });
    return;
  }

  res.status(403).json({ status: "error", message: "Access denied" });
}
