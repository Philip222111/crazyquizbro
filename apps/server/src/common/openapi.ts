import { applyDecorators } from "@nestjs/common";
import {
  ApiResponse,
  DocumentBuilder,
  SwaggerModule,
  type ApiResponseOptions,
  type ApiResponseSchemaHost,
} from "@nestjs/swagger";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { API_ERROR_MESSAGES, APPLICATION_VERSION } from "@mindclash/shared";
import type { RuntimeConfig } from "../config/runtime-config.js";

type SchemaObject = ApiResponseSchemaHost["schema"];

const metaProperties: Record<string, SchemaObject> = {
  requestId: {
    type: "string",
    format: "uuid",
    example: "c6105950-8813-4aa4-ad89-9451b51f5363",
  },
  timestamp: {
    type: "string",
    format: "date-time",
    example: "2026-12-02T21:00:00.000Z",
  },
};

export function responseSchema(
  data: SchemaObject,
  paged = false,
): SchemaObject {
  const pagination: Record<string, SchemaObject> = paged
    ? {
        page: { type: "integer", example: 1 },
        limit: { type: "integer", example: 20 },
        total: { type: "integer", example: 24 },
        totalPages: { type: "integer", example: 2 },
      }
    : {};
  const properties = { ...metaProperties, ...pagination };
  return {
    type: "object",
    required: ["success", "data", "meta"],
    properties: {
      success: { type: "boolean", enum: [true] },
      data,
      meta: { type: "object", required: Object.keys(properties), properties },
    },
  };
}
export const errorResponse: ApiResponseOptions = {
  description: "Standardisierter Fehler (siehe code).",
  schema: {
    type: "object",
    required: ["success", "error", "meta"],
    properties: {
      success: { type: "boolean", enum: [false] },
      error: {
        type: "object",
        required: ["code", "message"],
        properties: {
          code: {
            type: "string",
            enum: Object.keys(API_ERROR_MESSAGES),
            example: "RESOURCE_NOT_FOUND",
          },
          message: {
            type: "string",
            example: API_ERROR_MESSAGES.RESOURCE_NOT_FOUND,
          },
        },
      },
      meta: {
        type: "object",
        required: Object.keys(metaProperties),
        properties: metaProperties,
      },
    },
  },
};
export const healthSchema: SchemaObject = {
  type: "object",
  required: ["status", "database", "uptimeSeconds"],
  properties: {
    status: { type: "string", enum: ["ok", "degraded"] },
    database: {
      type: "string",
      enum: ["available", "unavailable", "not_configured"],
    },
    uptimeSeconds: { type: "number", example: 120 },
  },
};
export const CommonErrors = (...statuses: number[]) =>
  applyDecorators(
    ...statuses.map((status) => ApiResponse({ ...errorResponse, status })),
  );

export function setupSwagger(
  app: NestExpressApplication,
  config: RuntimeConfig,
) {
  if (!config.swagger) return;
  const builder = new DocumentBuilder()
    .setTitle("MINDCLASH REST API")
    .setDescription(
      "Öffentliche System- und Kategorie-API. Der Fragenpool ist nicht öffentlich.",
    )
    .setVersion(config.apiVersion + " / App " + APPLICATION_VERSION)
    .build();
  SwaggerModule.setup(
    "/api/docs",
    app,
    () => {
      const spec = SwaggerModule.createDocument(app, builder);
      spec.components ??= {};
      spec.components.schemas = {
        ...spec.components.schemas,
        CategoryNode: {
          type: "object",
          required: [...categorySchema.required!, "children"],
          properties: {
            ...categorySchema.properties,
            trainingCounts: { type: "object", additionalProperties: { type: "integer", minimum: 0 } },
            children: {
              type: "array",
              items: { $ref: "#/components/schemas/CategoryNode" },
            },
          },
        },
      };
      return spec;
    },
    {
      jsonDocumentUrl: "/api/docs/json",
      raw: ["json"],
      swaggerOptions: { persistAuthorization: false },
    },
  );
}

export const categorySchema: SchemaObject = {
  type: "object",
  required: [
    "id",
    "slug",
    "name",
    "description",
    "iconRef",
    "themeColor",
    "parentId",
    "sortOrder",
  ],
  properties: {
    id: {
      type: "string",
      format: "uuid",
      example: "4aa5f285-05f8-4c5f-b84f-57d039255229",
    },
    slug: { type: "string", example: "geografie" },
    name: { type: "string", example: "Geografie" },
    description: { type: "string", example: "Wissensgebiet: Geografie" },
    iconRef: { type: "string", example: "globe" },
    themeColor: { type: "string", example: "#4CAF99" },
    parentId: { type: "string", format: "uuid", nullable: true, example: null },
    sortOrder: { type: "integer", example: 0 },
  },
};
