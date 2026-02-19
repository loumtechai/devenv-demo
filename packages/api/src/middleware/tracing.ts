import { randomBytes } from "crypto";
import type { Request, Response, NextFunction } from "express";
import pino from "pino";

const logger = pino({ name: "api" });

function parseTraceparent(header: string | undefined): { traceId: string; spanId: string } {
  if (header) {
    const parts = header.split("-");
    if (parts.length === 4) {
      return { traceId: parts[1], spanId: parts[2] };
    }
  }
  return {
    traceId: randomBytes(16).toString("hex"),
    spanId: randomBytes(8).toString("hex"),
  };
}

export function tracingMiddleware(req: Request, res: Response, next: NextFunction): void {
  const { traceId, spanId } = parseTraceparent(req.headers["traceparent"] as string | undefined);
  const newSpanId = randomBytes(8).toString("hex");

  req.traceId = traceId;
  req.spanId = newSpanId;

  res.setHeader("traceparent", `00-${traceId}-${newSpanId}-01`);

  logger.info({
    msg: `${req.method} ${req.url}`,
    traceId,
    spanId: newSpanId,
    parentSpanId: spanId,
    service: "api",
  });

  next();
}

declare global {
  namespace Express {
    interface Request {
      traceId?: string;
      spanId?: string;
    }
  }
}
