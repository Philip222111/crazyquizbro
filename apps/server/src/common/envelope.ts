import {
  SetMetadata,
  type CallHandler,
  type ExecutionContext,
  type NestInterceptor,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import type { Response } from "express";
import { map, timeout } from "rxjs";
import { metadata } from "./http-context.js";
import { ApiException } from "./errors.js";
import type { Pagination } from "@mindclash/shared";

const ENVELOPE = Symbol("apiEnvelope");
export const Envelope = (kind: "data" | "page" = "data") =>
  SetMetadata(ENVELOPE, kind);
export interface PageResult<T> {
  items: T[];
  pagination: Pagination;
}

export class ResponseInterceptor implements NestInterceptor {
  private readonly reflector = new Reflector();
  constructor(private readonly deadline: number) {}

  intercept(context: ExecutionContext, next: CallHandler) {
    const mode = this.reflector.getAllAndOverride<"data" | "page">(ENVELOPE, [
      context.getHandler(),
      context.getClass(),
    ]);
    const response = context.switchToHttp().getResponse<Response>();
    return next.handle().pipe(
      timeout({
        first: this.deadline,
        with: () => {
          throw new ApiException("REQUEST_TIMEOUT", 504);
        },
      }),
      map((result: unknown) => {
        if (!mode) return result;
        const meta = metadata(response);
        if (mode === "page") {
          const { items, pagination } = result as PageResult<unknown>;
          return {
            success: true,
            data: items,
            meta: { ...meta, ...pagination },
          };
        }
        return { success: true, data: result, meta };
      }),
    );
  }
}
