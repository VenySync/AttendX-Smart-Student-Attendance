import { Router } from "express";
import {
  createProject,
  getAllProjects,
  getProjectById,
  updateProject,
  deleteProject,
  getMyProject,
} from "../controllers/project.controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { adminOnly, authorize } from "../middleware/authorize.js";

const router = Router();

// All routes require authentication
router.use(authenticate);

// GET /api/projects/my — GROUP_LEADER or STUDENT sees their team's project
router.get("/my", authorize("GROUP_LEADER", "STUDENT"), getMyProject);

// Admin-only
router.post("/", adminOnly, createProject);
router.get("/", adminOnly, getAllProjects);
router.delete("/:id", adminOnly, deleteProject);

// GET + PATCH are role-scoped (controller enforces team ownership)
router.get("/:id", authorize("ADMIN", "GROUP_LEADER", "STUDENT"), getProjectById);
router.patch("/:id", authorize("ADMIN", "GROUP_LEADER"), updateProject);

export default router;
