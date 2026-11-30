import type { Request, Response } from "express";
import { db } from "../prisma/db.js";

// ── createAbstract ────────────────────────────────────────────────────────────
/**
 * POST /api/abstracts
 * ADMIN only.
 *
 * Creates an abstract submission for a project.
 * Multiple abstracts per project are allowed (versioned).
 */
export async function createAbstract(req: Request, res: Response): Promise<void> {
  const { title, content, fileUrl, projectId, reviewNote } = req.body as {
    title?: string;
    content?: string;
    fileUrl?: string;
    projectId?: number;
    reviewNote?: string;
  };

  if (!title || !content || !projectId) {
    res.status(400).json({
      status: "error",
      message: "Required fields: title, content, projectId",
    });
    return;
  }

  const projectIdNum = Number(projectId);

  // Verify project exists
  const project = await db.orm.public.Project
    .where((p) => p.id.eq(projectIdNum))
    .select("id", "title")
    .first();

  if (!project) {
    res.status(404).json({ status: "error", message: "Project not found" });
    return;
  }

  // Auto-increment version: find the highest existing version
  const latestAbstract = await db.orm.public.Abstract
    .where((a) => a.projectId.eq(projectIdNum))
    .select("version")
    .orderBy((a) => a.version.desc())
    .first();

  const nextVersion = latestAbstract ? latestAbstract.version + 1 : 1;

  const abstract = await db.orm.public.Abstract
    .select("id", "title", "content", "fileUrl", "version", "status", "reviewNote", "projectId", "submittedAt")
    .create({
      title: title.trim(),
      content: content.trim(),
      fileUrl: fileUrl?.trim() ?? null,
      reviewNote: reviewNote?.trim() ?? null,
      projectId: projectIdNum,
      version: nextVersion,
    });

  res.status(201).json({
    status: "success",
    message: "Abstract created successfully",
    data: { abstract },
  });
}

// ── getAllAbstracts ───────────────────────────────────────────────────────────
/**
 * GET /api/abstracts
 * ADMIN only. Returns all abstracts with project and team info.
 */
export async function getAllAbstracts(req: Request, res: Response): Promise<void> {
  const abstracts = await db.orm.public.Abstract
    .select("id", "title", "content", "fileUrl", "version", "status", "reviewNote", "projectId", "submittedAt")
    .include("project", (p) =>
      p.select("id", "title", "groupId")
        .include("group", (g) => g.select("id", "name", "department"))
    )
    .orderBy((a) => a.submittedAt.desc())
    .all();

  res.status(200).json({
    status: "success",
    data: { abstracts, total: abstracts.length },
  });
}

// ── getAbstractById ───────────────────────────────────────────────────────────
/**
 * GET /api/abstracts/:id
 * ADMIN, GROUP_LEADER (own team), STUDENT (own team).
 */
export async function getAbstractById(req: Request, res: Response): Promise<void> {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    res.status(400).json({ status: "error", message: "Invalid abstract ID" });
    return;
  }

  const abstract = await db.orm.public.Abstract
    .where((a) => a.id.eq(id))
    .select("id", "title", "content", "fileUrl", "version", "status", "reviewNote", "projectId", "submittedAt")
    .include("project", (p) =>
      p.select("id", "title", "groupId")
        .include("group", (g) => g.select("id", "name", "leaderId"))
    )
    .first();

  if (!abstract) {
    res.status(404).json({ status: "error", message: "Abstract not found" });
    return;
  }

  const reqUser = req.user!;

  if (reqUser.role === "GROUP_LEADER") {
    if (abstract.project?.group?.leaderId !== reqUser.userId) {
      res.status(403).json({ status: "error", message: "Access denied. This abstract belongs to another team." });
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

    const groupId = abstract.project?.groupId;
    if (!groupId) {
      res.status(403).json({ status: "error", message: "Access denied." });
      return;
    }

    const membership = await db.orm.public.GroupMember
      .where((gm) => gm.groupId.eq(groupId))
      .where((gm) => gm.studentId.eq(student.id))
      .where((gm) => gm.isActive.eq(true))
      .select("id")
      .first();

    if (!membership) {
      res.status(403).json({ status: "error", message: "Access denied. You are not a member of this team." });
      return;
    }
  }

  res.status(200).json({ status: "success", data: { abstract } });
}

// ── updateAbstract ────────────────────────────────────────────────────────────
/**
 * PATCH /api/abstracts/:id
 * ADMIN only.
 */
export async function updateAbstract(req: Request, res: Response): Promise<void> {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    res.status(400).json({ status: "error", message: "Invalid abstract ID" });
    return;
  }

  const existing = await db.orm.public.Abstract
    .where((a) => a.id.eq(id))
    .select("id")
    .first();

  if (!existing) {
    res.status(404).json({ status: "error", message: "Abstract not found" });
    return;
  }

  const { title, content, fileUrl, status, reviewNote } = req.body as {
    title?: string;
    content?: string;
    fileUrl?: string | null;
    status?: string;
    reviewNote?: string | null;
  };

  const VALID_STATUSES = ["PENDING", "APPROVED", "REJECTED", "REVISION_REQUESTED"];

  if (status && !VALID_STATUSES.includes(status)) {
    res.status(400).json({
      status: "error",
      message: `Status must be one of: ${VALID_STATUSES.join(", ")}`,
    });
    return;
  }

  const patch: {
    title?: string;
    content?: string;
    fileUrl?: string | null;
    status?: string;
    reviewNote?: string | null;
  } = {};

  if (title !== undefined) patch.title = title.trim();
  if (content !== undefined) patch.content = content.trim();
  if (fileUrl !== undefined) patch.fileUrl = fileUrl?.trim() ?? null;
  if (status !== undefined) patch.status = status;
  if (reviewNote !== undefined) patch.reviewNote = reviewNote?.trim() ?? null;

  if (Object.keys(patch).length === 0) {
    res.status(400).json({ status: "error", message: "No valid fields provided to update" });
    return;
  }

  await db.orm.public.Abstract
    .where((a) => a.id.eq(id))
    .update(patch as { title?: string; content?: string });

  const updated = await db.orm.public.Abstract
    .where((a) => a.id.eq(id))
    .select("id", "title", "content", "fileUrl", "version", "status", "reviewNote", "projectId", "submittedAt")
    .first();

  res.status(200).json({
    status: "success",
    message: "Abstract updated successfully",
    data: { abstract: updated },
  });
}

// ── deleteAbstract ────────────────────────────────────────────────────────────
/**
 * DELETE /api/abstracts/:id
 * ADMIN only.
 */
export async function deleteAbstract(req: Request, res: Response): Promise<void> {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    res.status(400).json({ status: "error", message: "Invalid abstract ID" });
    return;
  }

  const existing = await db.orm.public.Abstract
    .where((a) => a.id.eq(id))
    .select("id", "title", "version")
    .first();

  if (!existing) {
    res.status(404).json({ status: "error", message: "Abstract not found" });
    return;
  }

  await db.orm.public.Abstract
    .where((a) => a.id.eq(id))
    .delete();

  res.status(200).json({
    status: "success",
    message: `Abstract v${existing.version} deleted successfully`,
  });
}

// ── getAbstractsByProject ─────────────────────────────────────────────────────
/**
 * GET /api/abstracts/project/:projectId
 * ADMIN, GROUP_LEADER (own), STUDENT (own).
 * Returns all abstract versions for a project, newest first.
 */
export async function getAbstractsByProject(req: Request, res: Response): Promise<void> {
  const projectId = Number(req.params.projectId);
  if (!Number.isInteger(projectId) || projectId < 1) {
    res.status(400).json({ status: "error", message: "Invalid project ID" });
    return;
  }

  // Verify project exists
  const project = await db.orm.public.Project
    .where((p) => p.id.eq(projectId))
    .select("id", "groupId")
    .include("group", (g) => g.select("id", "leaderId"))
    .first();

  if (!project) {
    res.status(404).json({ status: "error", message: "Project not found" });
    return;
  }

  const reqUser = req.user!;

  // Role-based access
  if (reqUser.role === "GROUP_LEADER") {
    if (project.group?.leaderId !== reqUser.userId) {
      res.status(403).json({ status: "error", message: "Access denied." });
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
      res.status(403).json({ status: "error", message: "Access denied." });
      return;
    }
  }

  const abstracts = await db.orm.public.Abstract
    .where((a) => a.projectId.eq(projectId))
    .select("id", "title", "content", "fileUrl", "version", "status", "reviewNote", "projectId", "submittedAt")
    .orderBy((a) => a.version.desc())
    .all();

  res.status(200).json({
    status: "success",
    data: { abstracts, total: abstracts.length },
  });
}
