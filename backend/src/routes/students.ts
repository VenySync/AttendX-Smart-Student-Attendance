import { Router } from "express";
import {
  createStudent,
  getAllStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
} from "../controllers/student.controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { adminOnly } from "../middleware/authorize.js";

const router = Router();

// All student management routes require authentication + ADMIN role
router.use(authenticate, adminOnly);

// POST   /api/students         — Create a new student
router.post("/", createStudent);

// GET    /api/students         — List all students (optional ?search=)
router.get("/", getAllStudents);

// GET    /api/students/:id     — Get one student by ID
router.get("/:id", getStudentById);

// PATCH  /api/students/:id     — Update student info
router.patch("/:id", updateStudent);

// DELETE /api/students/:id     — Delete student
router.delete("/:id", deleteStudent);

export default router;
