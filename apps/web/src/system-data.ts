import {
  API,
  CATEGORY_PATH,
  type ApiPage,
  type HealthResponse,
  type PublicCategory,
  type VersionResponse,
} from "@mindclash/shared";
import { api, ApiClientError, object } from "./api-client";

function string(value: unknown) {
  if (typeof value !== "string") throw new ApiClientError("invalid");
  return value;
}
function integer(value: unknown) {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0)
    throw new ApiClientError("invalid");
  return value;
}

function health(value: unknown): HealthResponse {
  const { status, database, uptimeSeconds } = object(value);
  if (
    typeof uptimeSeconds === "number" &&
    Number.isFinite(uptimeSeconds) &&
    uptimeSeconds >= 0
  ) {
    if (status === "ok" && database === "available")
      return { status, database, uptimeSeconds };
    if (
      status === "degraded" &&
      (database === "unavailable" || database === "not_configured")
    ) {
      return { status, database, uptimeSeconds };
    }
  }
  throw new ApiClientError("invalid");
}

export function getHealth(signal: AbortSignal) {
  return api.get(API.health, health, { signal, accept: [503], retry: false });
}
export function getVersion(signal: AbortSignal) {
  return api.get(
    API.version,
    (value): VersionResponse => ({ version: string(object(value).version) }),
    { signal },
  );
}

function categoryPage(value: unknown): ApiPage<PublicCategory> {
  const page = object(value);
  if (page.success !== true || !Array.isArray(page.data))
    throw new ApiClientError("invalid");
  const meta = object(page.meta);
  const data = page.data.map((row: unknown) => {
    const entry = object(row);
    return {
      id: string(entry.id),
      slug: string(entry.slug),
      name: string(entry.name),
      description: string(entry.description),
      iconRef: string(entry.iconRef),
      themeColor: string(entry.themeColor),
      parentId: entry.parentId === null ? null : string(entry.parentId),
      sortOrder: integer(entry.sortOrder),
    };
  });
  return {
    success: true,
    data,
    meta: {
      requestId: string(meta.requestId),
      timestamp: string(meta.timestamp),
      page: integer(meta.page),
      limit: integer(meta.limit),
      total: integer(meta.total),
      totalPages: integer(meta.totalPages),
    },
  };
}

export async function getFeaturedCategories(signal: AbortSignal) {
  const page = await api.get(
    CATEGORY_PATH + "?level=root&sort=order&limit=6",
    categoryPage,
    { signal },
  );
  return page.data.filter(({ parentId }) => parentId === null).slice(0, 6);
}

export async function getCategories(signal: AbortSignal) {
  const read = (page: number) =>
    api.get(CATEGORY_PATH + "?level=root&page=" + page, categoryPage, {
      signal,
    });
  const first = await read(1);
  const roots = [...first.data];
  // Technical preview, not a bulk catalogue export.
  for (
    let page = 2;
    page <= Math.min(first.meta.totalPages, 8) && roots.length < 100;
    page++
  ) {
    roots.push(...(await read(page)).data);
  }
  return { total: first.meta.total, roots: roots.slice(0, 100) };
}
