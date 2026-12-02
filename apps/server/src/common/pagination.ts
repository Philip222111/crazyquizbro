import type { Pagination } from "@mindclash/shared";
import type { RuntimeConfig } from "../config/runtime-config.js";
import { ApiException } from "./errors.js";

export function pageWindow(
  input: { page?: number; limit?: number },
  config: RuntimeConfig["pagination"],
) {
  const page = input.page ?? 1;
  const limit = input.limit ?? config.defaultLimit;
  if (
    !Number.isSafeInteger(page) ||
    page < 1 ||
    page > config.maxPage ||
    !Number.isSafeInteger(limit) ||
    limit < 1 ||
    limit > config.maxLimit
  ) {
    throw new ApiException("VALIDATION_FAILED", 400);
  }
  return { page, limit, skip: (page - 1) * limit, take: limit };
}
export function pageMeta(
  window: { page: number; limit: number },
  total: number,
): Pagination {
  return {
    page: window.page,
    limit: window.limit,
    total,
    totalPages: Math.ceil(total / window.limit),
  };
}
