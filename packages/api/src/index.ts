import express from "express";
import pino from "pino";
import { tracingMiddleware } from "./middleware/tracing.js";
import healthRouter from "./routes/health.js";
import todosRouter from "./routes/todos.js";

const logger = pino({ name: "api" });
const app = express();
const port = parseInt(process.env.PORT || "10000", 10);

app.use(express.json());
app.use(tracingMiddleware);
app.use(healthRouter);
app.use(todosRouter);

app.listen(port, "0.0.0.0", () => {
  logger.info({ msg: `API server listening on port ${port}`, service: "api" });
});
