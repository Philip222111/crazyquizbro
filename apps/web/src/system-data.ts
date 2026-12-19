import {
  API,
  defaultLocale,
  isLocale,
  type Locale,
  CATEGORY_PATH,
  CATEGORY_TREE_MAX_DEPTH,
  CATEGORY_TREE_MAX_NODES,
  type ApiPage,
  type CategoryNode,
  type HealthResponse,
  type PublicCategory,
  type VersionResponse,
} from "@mindclash/shared";
import { localizeCategory } from "./i18n/categories";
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
  const data = page.data.map(category);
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

function category(value: unknown): PublicCategory {
  const entry = object(value);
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
}

function categoryTree(value: unknown): CategoryNode[] {
  const response = object(value);
  if (response.success !== true || !Array.isArray(response.data))
    throw new ApiClientError("invalid");
  const seen = new Set<string>();
  function decode(
    value: unknown,
    parent: string | null,
    depth: number,
  ): CategoryNode {
    const node = category(value);
    const { children, trainingCounts } = object(value);
    const counts: CategoryNode["trainingCounts"] = {};
    if (trainingCounts !== undefined) {
      for (const [code, count] of Object.entries(object(trainingCounts))) {
        if (!isLocale(code)) throw new ApiClientError("invalid");
        counts[code] = integer(count);
      }
    }
    if (
      node.parentId !== parent ||
      seen.has(node.id) ||
      seen.size >= CATEGORY_TREE_MAX_NODES ||
      depth > CATEGORY_TREE_MAX_DEPTH ||
      !Array.isArray(children)
    )
      throw new ApiClientError("invalid");
    seen.add(node.id);
    return {
      ...node,
      ...(trainingCounts !== undefined && { trainingCounts: counts }),
      children: children.map((child) => decode(child, node.id, depth + 1)),
    };
  }
  return response.data.map((root) => decode(root, null, 1));
}

let cachedTree: { roots: CategoryNode[]; expiresAt: number } | undefined;
let pendingTree: ReturnType<typeof loadTree> | undefined;

function loadTree() {
  const controller = new AbortController();
  const { signal } = controller;
  const result = api.get(CATEGORY_PATH + "/tree", categoryTree, { signal })
    .then((roots) => {
      // A cancelled read must never replace a newer projection, even if the
      // transport has finished transferring the body when cancellation arrives.
      signal.throwIfAborted();
      cachedTree = roots.length
        ? { roots, expiresAt: Date.now() + 10_000 }
        : undefined;
      return roots;
    })
    .finally(() => {
      if (pendingTree?.controller === controller) pendingTree = undefined;
    });
  return { controller, result, readers: 0 };
}

export async function getCategoryTree(
  signal: AbortSignal,
  reuse = true,
  locale: Locale = defaultLocale,
) {
  return localizeTree(await getCategoryRoots(signal, reuse), locale);
}

export function localizeTree(roots: CategoryNode[], locale: Locale) {
  const translate = (node: CategoryNode): CategoryNode => ({
    ...localizeCategory(node, locale),
    children: node.children.map(translate),
  });
  return roots.map(translate);
}

export async function getCategoryRoots(signal: AbortSignal, reuse = true) {
  signal.throwIfAborted();
  if (!pendingTree && reuse && cachedTree && cachedTree.expiresAt > Date.now())
    return cachedTree.roots;
  const read = pendingTree ??= loadTree();
  read.readers++;
  return new Promise<CategoryNode[]>((resolve, reject) => {
    function abort() {
      reject(signal.reason);
      if (--read.readers === 0 && pendingTree === read) {
        pendingTree = undefined;
        read.controller.abort();
      }
    }
    signal.addEventListener("abort", abort, { once: true });
    void read.result.then(resolve, reject).finally(() => {
      signal.removeEventListener("abort", abort);
    });
  });
}

export async function getFeaturedCategories(
  signal: AbortSignal,
  favorites: readonly string[] = [],
  locale: Locale = defaultLocale,
) {
  const roots = await getCategoryTree(signal, true, locale);
  if (favorites.length) {
    const ids = new Set(favorites);
    const preferred = (node: CategoryNode): boolean =>
      ids.has(node.id) || node.children.some(preferred);
    const favored = roots.filter(preferred);
    const rest = roots.filter((root) => !favored.includes(root));
    return {
      items: [...favored, ...rest].slice(0, 6),
      preferred: favored.length > 0,
    };
  }
  return {
    items: roots.slice(0, 6),
    preferred: false,
  };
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
  return {
    total: first.meta.total,
    roots: roots.slice(0, 100),
  };
}
