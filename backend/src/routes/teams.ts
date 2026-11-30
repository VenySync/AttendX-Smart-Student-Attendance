import { Router } from "express";
import {
  createTeam,
  getAllTeams,
  getTeamById,
  updateTeam,
  deleteTeam,
  addMember,
  removeMember,
  getMyTeam,
} from "../controllers/team.controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { adminOnly, authorize } from "../middleware/authorize.js";

const router = Router();

// All routes require authentication
router.use(authenticate);

// GET /api/teams/my — GROUP_LEADER or STUDENT sees their own team
router.get("/my", authorize("GROUP_LEADER", "STUDENT"), getMyTeam);

// Admin-only team CRUD
router.post("/", adminOnly, createTeam);
router.get("/", adminOnly, getAllTeams);
router.patch("/:id", adminOnly, updateTeam);
router.delete("/:id", adminOnly, deleteTeam);

// GET /api/teams/:id — ADMIN, GROUP_LEADER (own team), STUDENT (own team)
router.get("/:id", authorize("ADMIN", "GROUP_LEADER", "STUDENT"), getTeamById);

// Team member management — ADMIN only
router.post("/:id/members", adminOnly, addMember);
router.delete("/:id/members/:studentId", adminOnly, removeMember);

export default router;
