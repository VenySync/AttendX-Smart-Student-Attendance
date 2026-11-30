import type { Request, Response } from "express";
import { db } from "../prisma/db.js";

// ── createProject ─────────────────────────────────────────────────────────────
/**
 * POST /api/projects
 * ADMIN only.
 *
 * Creates a Project and assigns it to a Group (team).
 * Schema enforces one project per group (groupId is UNIQUE on Project).
 */
export async function createProject(req: Request, res: Response): Promise<void> {
  const { title, description, domain, groupId, startDate, endDate } = req.body as {
    title?: string;
    description?: string;
    domain?: string;
    groupId?: number;
    startDate?: string;
    endDate?: string;
  };

  if (!title || !groupId) {
    res.status(400).json({ status: "error", message: "Required fields: title, groupId" });
    return;
  }

  const groupIdNum = Number(groupId);

  // Verify team exists
  const group = await db.orm.public.Group
    .where((g) => g.id.eq(groupIdNum))
    .select("id", "name")
    .first();

  if (!group) {
    res.status(404).json({ status: "error", message: "Team not found" });
    return;
  }

  // Prevent duplicate — schema has @unique on Project.groupId
  const existing = await db.orm.public.Project
    .where((p) => p.groupId.eq(groupIdNum))
    .select("id")
    .first();

  if (existing) {
    res.status(409).json({
      status: "error",
      message: "This team already has an assigned project",
    });
    return;
  }

  const project = await db.orm.public.Project
    .select("id", "title", "description", "domain", "groupId", "startDate", "endDate", "isCompleted", "createdAt")
    .create({
      title: title.trim(),
      description: description?.trim() ?? null,
      domain: domain?.trim() ?? null,
      groupId: groupIdNum,
      startDate: startDate ? new Date(startDate) : null,
      endDate: endDate ? new Date(endDate) : null,
    });

  res.status(201).json({
    status: "success",
    message: "Project created successfully",
    data: { project },
  });
}

// ── getAllProjects ─────────────────────────────────────────────────────────────
/**
 * GET /api/projects
 * ADMIN only. Returns all projects with team and abstract count.
 */
export async function getAllProjects(req: Request, res: Response): Promise<void> {
  const projects = await db.orm.public.Project
    .select("id", "title", "description", "domain", "groupId", "startDate", "endDate", "isCompleted", "createdAt")
    .include("group", (g) =>
      g.select("id", "name", "department", "batchYear")
        .include("leader", (l) => l.select("id", "name", "email"))
    )
    .include("abstracts", (a) => a.count())
    .orderBy((p) => p.createdAt.desc())
    .all();

  res.status(200).json({
    status: "success",
    data: { projects, total: projects.length },
  });
}

// ── getProjectById ────────────────────────────────────────────────────────────
/**
 * GET /api/projects/:id
 * ADMIN, GROUP_LEADER (own), STUDENT (own team).
 */
export async function getProjectById(req: Request, res: Response): Promise<void> {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    res.status(400).json({ status: "error", message: "Invalid project ID" });
    return;
  }

  const project = await db.orm.public.Project
    .where((p) => p.id.eq(id))
    .select("id", "title", "description", "domain", "groupId", "startDate", "endDate", "isCompleted", "createdAt")
    .include("group", (g) =>
      g.select("id", "name", "department", "batchYear", "isActive", "leaderId")
        .include("leader", (l) => l.select("id", "name", "email"))
    )
    .include("abstracts", (a) =>
      a
        .select("id", "title", "content", "fileUrl", "version", "status", "reviewNote", "submittedAt")
        .orderBy((ab) => ab.version.desc())
    )
    .first();

  if (!project) {
    res.status(404).json({ status: "error", message: "Project not found" });
    return;
  }

  // Role-based access check
  const reqUser = req.user!;

  if (reqUser.role === "GROUP_LEADER") {
    if (project.group?.leaderId !== reqUser.userId) {
      res.status(403).json({ status: "error", message: "Access denied. You can only view your team's project." });
      return;
    }
  }

  if (reqUser.role === "STUDENT") {
    const student = await db.orm.public.Student
      .where((s) => s.userId.eq(reqUser.userId))
      .select("id")
      .first();

    if (!student) {
      res.status(403).json({ status: "error", message: "Student profile not found" });
      return;
    }

    const membership = await db.orm.public.GroupMember
      .where((gm) => gm.groupId.eq(project.groupId))
      .where((gm) => gm.studentId.eq(student.id))
      .where((gm) => gm.isActive.eq(true))
      .select("id")
      .first();

    if (!membership) {
      res.status(403).json({ status: "error", message: "Access denied. You are not a member of this team." });
      return;
    }
  }

  res.status(200).json({ status: "success", data: { project } });
}

// ── updateProject ─────────────────────────────────────────────────────────────
/**
 * PATCH /api/projects/:id
 * ADMIN: can update all fields.
 * GROUP_LEADER: can update description and domain only (product details + stage).
 */
export async function updateProject(req: Request, res: Response): Promise<void> {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    res.status(400).json({ status: "error", message: "Invalid project ID" });
    return;
  }

  const existing = await db.orm.public.Project
    .where((p) => p.id.eq(id))
    .select("id", "groupId")
    .include("group", (g) => g.select("id", "leaderId"))
    .first();

  if (!existing) {
    res.status(404).json({ status: "error", message: "Project not found" });
    return;
  }

  const reqUser = req.user!;

  // GROUP_LEADER can only update their own team's project
  if (reqUser.role === "GROUP_LEADER") {
    if (existing.group?.leaderId !== reqUser.userId) {
      res.status(403).json({ status: "error", message: "Access denied. You can only update your team's project." });
      return;
    }
  }

  const { title, description, domain, startDate, endDate, isCompleted } = req.body as {
    title?: string;
    description?: string;
    domain?: string;
    startDate?: string | null;
    endDate?: string | null;
    isCompleted?: boolean;
  };

  const patch: {
    title?: string;
    description?: string | null;
    domain?: string | null;
    startDate?: Date | null;
    endDate?: Date | null;
    isCompleted?: boolean;
  } = {};

  // GROUP_LEADER can only update description, domain, isCompleted (product details + stage)
  if (reqUser.role === "GROUP_LEADER") {
    if (description !== undefined) patch.description = description.trim() || null;
    if (domain !== undefined) patch.domain = domain.trim() || null;
    if (isCompleted !== undefined) patch.isCompleted = Boolean(isCompleted);
  } else {
    // ADMIN can update all fields
    if (title !== undefined) patch.title = title.trim();
    if (description !== undefined) patch.description = description.trim() || null;
    if (domain !== undefined) patch.domain = domain.trim() || null;
    if (startDate !== undefined) patch.startDate = startDate ? new Date(startDate) : null;
    if (endDate !== undefined) patch.endDate = endDate ? new Date(endDate) : null;
    if (isCompleted !== undefined) patch.isCompleted = Boolean(isCompleted);
  }

  if (Object.keys(patch).length === 0) {
    res.status(400).json({ status: "error", message: "No valid fields provided to update" });
    return;
  }

  await db.orm.public.Project
    .where((p) => p.id.eq(id))
    .update(patch);

  const updated = await db.orm.public.Project
    .where((p) => p.id.eq(id))
    .select("id", "title", "description", "domain", "groupId", "startDate", "endDate", "isCompleted", "createdAt")
    .include("group", (g) => g.select("id", "name", "department", "batchYear"))
    .first();

  res.status(200).json({
    status: "success",
    message: "Project updated successfully",
    data: { project: updated },
  });
}

// ── deleteProject ─────────────────────────────────────────────────────────────
/**
 * DELETE /api/projects/:id
 * ADMIN only. Cascades to Abstract and Task.
 */
export async function deleteProject(req: Request, res: Response): Promise<void> {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    res.status(400).json({ status: "error", message: "Invalid project ID" });
    return;
  }

  const existing = await db.orm.public.Project
    .where((p) => p.id.eq(id))
    .select("id", "title")
    .first();

  if (!existing) {
    res.status(404).json({ status: "error", message: "Project not found" });
    return;
  }

  await db.orm.public.Project
    .where((p) => p.id.eq(id))
    .delete();

  res.status(200).json({
    status: "success",
    message: `Project "${existing.title}" deleted successfully`,
  });
}

// ── getMyProject ──────────────────────────────────────────────────────────────
/**
 * GET /api/projects/my
 * GROUP_LEADER — returns their team's project.
 * STUDENT — returns their team's project.
 */
export async function getMyProject(req: Request, res: Response): Promise<void> {
  const reqUser = req.user!;

  let groupId: number | null = null;

  if (reqUser.role === "GROUP_LEADER") {
    const group = await db.orm.public.Group
      .where((g) => g.leaderId.eq(reqUser.userId))
      .select("id")
      .first();

    if (!group) {
      res.status(404).json({ status: "error", message: "No team assigned to you" });
      return;
    }
    groupId = group.id;
  } else if (reqUser.role === "STUDENT") {
    const student = await db.orm.public.Student
      .where((s) => s.userId.eq(reqUser.userId))
      .select("id")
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
      res.status(404).json({ status: "error", message: "You are not assigned to any team" });
      return;
    }
    groupId = membership.groupId;
  }

  if (!groupId) {
    res.status(403).json({ status: "error", message: "Access denied" });
    return;
  }

  const project = await db.orm.public.Project
    .where((p) => p.groupId.eq(groupId!))
    .select("id", "title", "description", "domain", "groupId", "startDate", "endDate", "isCompleted", "createdAt")
    .include("group", (g) =>
      g.select("id", "name", "department", "batchYear")
        .include("leader", (l) => l.select("id", "name", "email"))
    )
    .include("abstracts", (a) =>
      a
        .select("id", "title", "content", "fileUrl", "version", "status", "reviewNote", "submittedAt")
        .orderBy((ab) => ab.version.desc())
    )
    .first();

  if (!project) {
    res.status(404).json({ status: "error", message: "No project assigned to your team yet" });
    return;
  }

  res.status(200).json({ status: "success", data: { project } });
}
