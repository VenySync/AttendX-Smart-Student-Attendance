import { Router, type Request, type Response } from "express";

const router = Router();

/**
 * GET /api/health
 * Returns the current health status of the API server.
 * Used by monitoring tools and frontend startup checks.
 */
router.get("/", (_req: Request, res: Response) => {
  res.status(200).json({
    status: "ok",
    service: "AttendX API",
    version: "1.0.0",
    timestamp: new Date().toISOString(),
    uptime: Math.floor(process.uptime()),
    environment: process.env.NODE_ENV ?? "development",
  });
});

export default router;
