import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "@prisma/client";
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

  tree(depth = CATEGORY_TREE_MAX_DEPTH) {
    return this.read(async (tx) => {
      const roots: CategoryNode[] = [];
      const visited = new Map<string, CategoryNode>();
      let parentIds: string[] = [];
      for (let level = 1; level <= depth; level++) {
        if (level !== 1 && parentIds.length === 0) break;
        const rows = await tx.category.findMany({
          where: {
            active: true,
            parentId: level === 1 ? null : { in: parentIds },
          },
          select: publicFields,
          orderBy: [{ sortOrder: "asc" }, { slug: "asc" }],
          take: CATEGORY_TREE_MAX_NODES - visited.size + 1,
        });
        if (rows.length + visited.size > CATEGORY_TREE_MAX_NODES)
          throw new ApiException("SERVICE_UNAVAILABLE", 503);
        parentIds = [];
        for (const row of rows) {
          if (visited.has(row.id)) continue;
          const entry: CategoryNode = { ...row, children: [] };
          if (row.parentId === null) roots.push(entry);
          else visited.get(row.parentId)?.children.push(entry);
          visited.set(row.id, entry);
          parentIds.push(row.id);
        }
      }
      return roots;
    });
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
