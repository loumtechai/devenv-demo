import { Queue } from "bullmq";
import IORedis from "ioredis";

const redisUrl = process.env.REDIS_URL || `redis://localhost:${process.env.REDIS_PORT || 6379}`;
const connection = new IORedis(redisUrl, { maxRetriesPerRequest: null });

export const todoQueue = new Queue("todo-events", { connection });

export { connection as redis };
