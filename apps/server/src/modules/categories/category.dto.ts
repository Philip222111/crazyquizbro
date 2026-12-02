import { applyDecorators } from "@nestjs/common";
import { ApiQuery } from "@nestjs/swagger";
import {
  CATEGORY_TREE_MAX_DEPTH,
  PAGINATION_DEFAULTS,
  type CategoryQuery,
} from "@mindclash/shared";
import { z } from "zod";
import { queryInteger, slug, uuid } from "../../common/validation.js";

const levelValues = ["root", "child"] as const;
const sorts = ["order", "name", "slug"] as const;
const directions = ["asc", "desc"] as const;
const pagination = {
  page: queryInteger(PAGINATION_DEFAULTS.maxPage).optional(),
  limit: queryInteger(PAGINATION_DEFAULTS.maxLimit).optional(),
};
const common = {
  ...pagination,
  search: z.string().trim().min(1).max(80).optional(),
  slug: slug.optional(),
  sort: z.enum(sorts).optional(),
  direction: z.enum(directions).optional(),
};
const listSchema = z
  .strictObject({
    ...common,
    level: z.enum(levelValues).optional(),
    parentId: uuid.optional(),
  })
  .refine((value) => value.level !== "root" || !value.parentId);
const childSchema = z.strictObject(common);

export class ListCategoriesDto implements CategoryQuery {
  static readonly schema = listSchema;
  declare page?: number;
  declare limit?: number;
  declare search?: string;
  declare slug?: string;
  declare sort?: (typeof sorts)[number];
  declare direction?: (typeof directions)[number];
  declare level?: (typeof levelValues)[number];
  declare parentId?: string;
}
export class ChildCategoriesDto {
  static readonly schema = childSchema;
  declare page?: number;
  declare limit?: number;
  declare search?: string;
  declare slug?: string;
  declare sort?: (typeof sorts)[number];
  declare direction?: (typeof directions)[number];
}
export class CategoryIdDto {
  static readonly schema = z.strictObject({ id: uuid });
  declare id: string;
}
export class CategoryTreeDto {
  static readonly schema = z.strictObject({
    depth: queryInteger(CATEGORY_TREE_MAX_DEPTH).optional(),
  });
  declare depth?: number;
}
export class NoQueryDto {
  static readonly schema = z.strictObject({});
}

export function CategoryQueryDocs(children = false) {
  const fields = [
    ApiQuery({
      name: "page",
      required: false,
      schema: {
        type: "integer",
        minimum: 1,
        maximum: PAGINATION_DEFAULTS.maxPage,
        default: 1,
      },
    }),
    ApiQuery({
      name: "limit",
      required: false,
      description: "Standard 20; Laufzeitgrenzen können niedriger sein.",
      schema: {
        type: "integer",
        minimum: 1,
        maximum: PAGINATION_DEFAULTS.maxLimit,
        default: 20,
      },
    }),
    ApiQuery({
      name: "search",
      required: false,
      schema: { type: "string", minLength: 1, maxLength: 80, example: "Geo" },
    }),
    ApiQuery({
      name: "slug",
      required: false,
      schema: { type: "string", maxLength: 100, example: "geografie" },
    }),
    ApiQuery({
      name: "sort",
      required: false,
      enum: [...sorts],
      description: "Standard: order",
    }),
    ApiQuery({
      name: "direction",
      required: false,
      enum: [...directions],
      description: "Standard: asc",
    }),
  ];
  if (!children)
    fields.push(
      ApiQuery({ name: "level", required: false, enum: [...levelValues] }),
      ApiQuery({
        name: "parentId",
        required: false,
        schema: { type: "string", format: "uuid" },
        description: "Nicht zusammen mit level=root.",
      }),
    );
  return applyDecorators(...fields);
}
