import { Worker } from "bullmq";
import express from "express";
import IORedis from "ioredis";
import pino from "pino";

const logger = pino({ name: "worker" });
const port = parseInt(process.env.PORT || "10001", 10);
const redisUrl = process.env.REDIS_URL || `redis://localhost:${process.env.REDIS_PORT || 6379}`;
const connection = new IORedis(redisUrl, { maxRetriesPerRequest: null });

// BullMQ worker processing todo events
const worker = new Worker(
  "todo-events",
  async (job) => {
    logger.info({
      msg: `Processing job: ${job.name}`,
      jobId: job.id,
      todoId: job.data.id,
      title: job.data.title,
      service: "worker",
    });

    // Simulate some work (e.g., sending notification, indexing)
    await new Promise((resolve) => setTimeout(resolve, 100));

    logger.info({
      msg: `Job completed: ${job.name}`,
      jobId: job.id,
      todoId: job.data.id,
      service: "worker",
    });
  },
  { connection },
);

worker.on("failed", (job, err) => {
  logger.error({
    msg: `Job failed: ${job?.name}`,
    jobId: job?.id,
    error: err.message,
    service: "worker",
  });
});

// Health endpoint
const app = express();

app.get("/health", async (_req, res) => {
  try {
    await connection.ping();
    res.json({ status: "ok", checks: { redis: "ok" } });
  } catch {
    res.status(503).json({ status: "degraded", checks: { redis: "error" } });
  }
});

app.listen(port, "0.0.0.0", () => {
  logger.info({ msg: `Worker health endpoint on port ${port}`, service: "worker" });
});
