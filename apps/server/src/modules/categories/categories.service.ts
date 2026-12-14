import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { trainingInventory } from "../../game/questions.js";
import {
  CATEGORY_TREE_MAX_DEPTH,
  CATEGORY_TREE_MAX_NODES,
  type CategoryNode,
  type CategoryQuery,
  type PublicCategory,
} from "@mindclash/shared";
import { CONFIG, type RuntimeConfig } from "../../config/runtime-config.js";
import { PrismaService } from "../../database/prisma.service.js";
import { pageMeta, pageWindow } from "../../common/pagination.js";
import { ApiException } from "../../common/errors.js";
import type { PageResult } from "../../common/envelope.js";

const publicFields = {
  id: true,
  slug: true,
  name: true,
  description: true,
  iconRef: true,
  themeColor: true,
  parentId: true,
  sortOrder: true,
} satisfies Prisma.CategorySelect;
const sortFields = { order: "sortOrder", name: "name", slug: "slug" } as const;
function escapePattern(text: string) {
  return text.replace(/[\\%_]/g, "\\$&");
}

@Injectable()
export class CategoriesService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(CONFIG) private readonly config: RuntimeConfig,
  ) {}

  list(query: CategoryQuery): Promise<PageResult<PublicCategory>> {
    return this.listWhere(query);
  }

  children(
    id: string,
    query: CategoryQuery,
  ): Promise<PageResult<PublicCategory>> {
    return this.listWhere(query, id);
  }

  private listWhere(query: CategoryQuery, parent?: string) {
    const window = pageWindow(query, this.config.pagination);
    const direction = query.direction ?? "asc";
    const field = sortFields[query.sort ?? "order"];
    const sort: Prisma.CategoryOrderByWithRelationInput[] =
      field === "slug"
        ? [{ slug: direction }]
        : [{ [field]: direction }, { slug: "asc" }];
    const where: Prisma.CategoryWhereInput = {
      active: true,
      parentId:
        parent ??
        query.parentId ??
        (query.level === "root"
          ? null
          : query.level === "child"
            ? { not: null }
            : undefined),
      name: query.search
        ? { contains: escapePattern(query.search), mode: "insensitive" }
        : undefined,
      slug: query.slug,
    };
    return this.read(async (tx) => {
      if (parent) await this.requireCategory(tx, parent);
      const items = await tx.category.findMany({
        where,
        select: publicFields,
        orderBy: sort,
        skip: window.skip,
        take: window.take,
      });
      const total = await tx.category.count({ where });
      return { items, pagination: pageMeta(window, total) };
    });
  }

  detail(id: string) {
    return this.prisma.db.category
      .findFirst({ where: { id, active: true }, select: publicFields })
      .then((category) => {
        if (!category) throw new NotFoundException();
        return category;
      });
  }

  // Discovery only. Both the availability endpoint and match creation recheck live releases.
  private inventory?: { expires: number; request: ReturnType<typeof trainingInventory> };

  private topicCounts() {
    const now = Date.now();
    if (this.inventory && this.inventory.expires > now) return this.inventory.request;
    const request = trainingInventory(this.prisma.db, new Date(now));
    this.inventory = { expires: now + 10_000, request };
    void request.catch(() => {
      if (this.inventory?.request === request) this.inventory = undefined;
    });
    return request;
  }

  async tree(depth = CATEGORY_TREE_MAX_DEPTH) {
    const rows = await this.prisma.db.$queryRaw<PublicCategory[]>`
      WITH RECURSIVE tree AS (
        SELECT id, 1 AS depth FROM "Category" WHERE active AND "parentId" IS NULL
        UNION ALL
        SELECT c.id, tree.depth + 1
        FROM tree JOIN "Category" c ON c."parentId" = tree.id
        WHERE c.active AND tree.depth < ${depth}
      ), bounded AS (
        SELECT id, depth FROM tree LIMIT ${CATEGORY_TREE_MAX_NODES + 1}
      )
      SELECT c.id,c.slug,c.name,c.description,c."iconRef",c."themeColor",c."parentId",c."sortOrder"
      FROM bounded JOIN "Category" c ON c.id = bounded.id
      ORDER BY bounded.depth,c."sortOrder",c.slug`;
    if (rows.length > CATEGORY_TREE_MAX_NODES)
      throw new ApiException("SERVICE_UNAVAILABLE", 503);
    const inventory = this.config.training
      ? await this.topicCounts()
      : undefined;
    const roots: CategoryNode[] = [];
    const nodes = new Map<string, CategoryNode>();
    for (const row of rows) {
      const node: CategoryNode = { ...row, children: [] };
      if (inventory) node.trainingCounts = inventory.get(row.id) ?? {};
      if (row.parentId === null) roots.push(node);
      else nodes.get(row.parentId)?.children.push(node);
      nodes.set(row.id, node);
    }
    return roots;
  }

  private async requireCategory(tx: Prisma.TransactionClient, id: string) {
    if (
      !(await tx.category.findFirst({
        where: { id, active: true },
        select: { id: true },
      }))
    )
      throw new NotFoundException();
  }

  private read<T>(query: (tx: Prisma.TransactionClient) => Promise<T>) {
    const deadline = this.config.requestTimeoutMs;
    return this.prisma.db.$transaction(query, {
      isolationLevel: "RepeatableRead",
      maxWait: Math.min(1000, deadline),
      timeout: deadline,
    });
  }
}
