import { randomUUID } from "node:crypto";
import { performance } from "node:perf_hooks";
import type { Request, RequestHandler, Response } from "express";
import type { ApiMeta } from "@mindclash/shared";
import type { JsonLogger } from "./logger.js";

export function metadata(response: Response): ApiMeta {
  return {
    requestId: String(response.getHeader("X-Request-Id")),
    timestamp: new Date().toISOString(),
  };
}

function safeMethod(method: string) {
  return ["GET", "HEAD", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"].includes(
    method,
  )
    ? method
    : "OTHER";
}

function safeRoute(request: Request): string {
  const template: unknown = request.route?.path;
  if (typeof template === "string") return template;
  // Express middleware/404 may have no matched route. Do not log the path or query.
  return "(unmatched)";
}

export function trackRequests(logger: JsonLogger): RequestHandler {
  return (request, response, next) => {
    const started = performance.now();
    const requestId = randomUUID();
    response.setHeader("X-Request-Id", requestId);
    response.once("close", () => {
      const completed = response.writableFinished;
      const status = completed ? response.statusCode : 499;
      logger.event(
        status >= 500 ? "ERROR" : status >= 400 ? "WARN" : "INFO",
        "http.request",
        {
          method: safeMethod(request.method),
          route: safeRoute(request),
          status,
          requestId,
          durationMs: Math.round(performance.now() - started),
        },
      );
    });
    next();
  };
}
