import { Router } from "express";
import {
  createAbstract,
  getAllAbstracts,
  getAbstractById,
  updateAbstract,
  deleteAbstract,
  getAbstractsByProject,
} from "../controllers/abstract.controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { adminOnly, authorize } from "../middleware/authorize.js";

const router = Router();

// All routes require authentication
router.use(authenticate);

// GET /api/abstracts/project/:projectId — all versions for a project (role-scoped)
router.get("/project/:projectId", authorize("ADMIN", "GROUP_LEADER", "STUDENT"), getAbstractsByProject);

// Admin-only
router.post("/", adminOnly, createAbstract);
router.get("/", adminOnly, getAllAbstracts);
router.patch("/:id", adminOnly, updateAbstract);
router.delete("/:id", adminOnly, deleteAbstract);

// GET single abstract — role-scoped (controller enforces team ownership)
router.get("/:id", authorize("ADMIN", "GROUP_LEADER", "STUDENT"), getAbstractById);

export default router;
