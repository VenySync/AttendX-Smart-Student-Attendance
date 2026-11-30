import express, { type Application, type Request, type Response, type NextFunction } from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import dotenv from "dotenv";

import healthRouter from "./routes/health.js";
import authRouter from "./routes/auth.js";
import studentRouter from "./routes/students.js";
import teamRouter from "./routes/teams.js";
import projectRouter from "./routes/projects.js";
import abstractRouter from "./routes/abstracts.js";
import { errorHandler } from "./middleware/errorHandler.js";

dotenv.config();

const app: Application = express();
const PORT = process.env.PORT ?? 5000;

// ── Security & Utility Middleware ──────────────────────────────────────────────
app.use(helmet());
app.use(morgan("dev"));
app.use(
  cors({
    origin: process.env.FRONTEND_URL ?? "http://localhost:3000",
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Routes ─────────────────────────────────────────────────────────────────────
app.use("/api/health", healthRouter);
app.use("/api/auth", authRouter);
app.use("/api/students", studentRouter);
app.use("/api/teams", teamRouter);
app.use("/api/projects", projectRouter);
app.use("/api/abstracts", abstractRouter);

// ── 404 Handler ───────────────────────────────────────────────────────────────
app.use((_req: Request, res: Response) => {
  res.status(404).json({
    status: "error",
    message: "Route not found",
  });
});

// ── Global Error Handler ──────────────────────────────────────────────────────
app.use(
  errorHandler as (
    err: Error,
    req: Request,
    res: Response,
    next: NextFunction
  ) => void
);

// ── Start Server ──────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀 AttendX API running at http://localhost:${PORT}`);
  console.log(`📋 Health     : http://localhost:${PORT}/api/health`);
  console.log(`🔐 Auth       : http://localhost:${PORT}/api/auth`);
  console.log(`👨‍🎓 Students   : http://localhost:${PORT}/api/students`);
  console.log(`👥 Teams      : http://localhost:${PORT}/api/teams`);
  console.log(`📁 Projects   : http://localhost:${PORT}/api/projects`);
  console.log(`📄 Abstracts  : http://localhost:${PORT}/api/abstracts`);
  console.log(`🌍 Env        : ${process.env.NODE_ENV ?? "development"}\n`);
});

export default app;
