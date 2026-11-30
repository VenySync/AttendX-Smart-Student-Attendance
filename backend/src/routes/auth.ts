import { Router } from "express";
import { register, login, getMe } from "../controllers/auth.controller.js";
import { authenticate } from "../middleware/authenticate.js";

const router = Router();

// POST /api/auth/register — create a new account (STUDENT or GROUP_LEADER only)
router.post("/register", register);

// POST /api/auth/login — authenticate and receive a JWT
router.post("/login", login);

// GET /api/auth/me — return the logged-in user's profile (JWT required)
router.get("/me", authenticate, getMe);

export default router;
