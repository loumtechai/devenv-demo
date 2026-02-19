import { Router, type Request, type Response } from "express";
import db from "../db.js";
import { redis } from "../queue.js";

const router = Router();

router.get("/health", async (_req: Request, res: Response) => {
  const checks: Record<string, string> = {};

  try {
    await db.raw("SELECT 1");
    checks.database = "ok";
  } catch {
    checks.database = "error";
  }

  try {
    await redis.ping();
    checks.redis = "ok";
  } catch {
    checks.redis = "error";
  }

  const allOk = Object.values(checks).every((v) => v === "ok");
  res.status(allOk ? 200 : 503).json({ status: allOk ? "ok" : "degraded", checks });
});

export default router;
