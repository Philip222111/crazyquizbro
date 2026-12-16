import {
  ArgumentsHost,
  Catch,
  HttpException,
  type ExceptionFilter,
} from "@nestjs/common";
import { Prisma } from "@prisma/client";
import type { Response } from "express";
import {
  API_ERROR_MESSAGES,
  type ApiErrorCode,
  type ApiFailure,
} from "@mindclash/shared";
import { metadata } from "./http-context.js";
import type { JsonLogger } from "./logger.js";

const BY_STATUS: Readonly<Partial<Record<number, ApiErrorCode>>> = {
  400: "BAD_REQUEST",
  401: "UNAUTHENTICATED",
  403: "FORBIDDEN",
  404: "RESOURCE_NOT_FOUND",
  409: "CONFLICT",
  413: "PAYLOAD_TOO_LARGE",
  415: "UNSUPPORTED_MEDIA",
  422: "VALIDATION_FAILED",
  429: "RATE_LIMITED",
  500: "INTERNAL_ERROR",
  503: "SERVICE_UNAVAILABLE",
  504: "REQUEST_TIMEOUT",
};
const PRISMA_ERRORS: Readonly<Partial<Record<string, [number, ApiErrorCode]>>> =
  {
    P1001: [503, "SERVICE_UNAVAILABLE"],
    P1002: [503, "SERVICE_UNAVAILABLE"],
    P1008: [504, "REQUEST_TIMEOUT"],
    P1017: [503, "SERVICE_UNAVAILABLE"],
    P2002: [409, "DUPLICATE_RESOURCE"],
    P2003: [409, "CONFLICT"],
    P2004: [409, "CONFLICT"],
    P2024: [503, "SERVICE_UNAVAILABLE"],
    P2025: [404, "RESOURCE_NOT_FOUND"],
    P2028: [503, "SERVICE_UNAVAILABLE"],
    P2034: [409, "CONFLICT"],
  };

export class ApiException extends HttpException {
  constructor(
    readonly code: ApiErrorCode,
    status: number,
  ) {
    super(API_ERROR_MESSAGES[code], status);
  }
}
export class RateWindowException extends ApiException {
  constructor(readonly retryAfterSeconds: number) {
    super("RATE_LIMITED", 429);
  }
}
export function classifyError(error: unknown): [number, ApiErrorCode] {
  if (error instanceof ApiException) return [error.getStatus(), error.code];
  if (error instanceof HttpException) {
    const status = error.getStatus();
    const code = BY_STATUS[status];
    return code ? [status, code] : [500, "INTERNAL_ERROR"];
  }
  if (error instanceof Prisma.PrismaClientKnownRequestError)
    return PRISMA_ERRORS[error.code] ?? [500, "INTERNAL_ERROR"];
  if (error instanceof Prisma.PrismaClientInitializationError)
    return [503, "SERVICE_UNAVAILABLE"];
  return [500, "INTERNAL_ERROR"];
}
export function writeError(
  response: Response,
  status: number,
  code: ApiErrorCode,
) {
  const body: ApiFailure = {
    success: false,
    error: { code, message: API_ERROR_MESSAGES[code] },
    meta: metadata(response),
  };
  response.status(status).json(body);
}

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  constructor(private readonly logger: JsonLogger) {}
  catch(error: unknown, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();
    const [status, code] = classifyError(error);
    if (status >= 500)
      this.logger.event("ERROR", "http.failure", {
        code,
        requestId: metadata(response).requestId,
      });
    if (!response.headersSent && !response.destroyed) {
      if(error instanceof RateWindowException) response.setHeader("Retry-After",String(error.retryAfterSeconds));
      writeError(response, status, code);
    }
  }
}
