import type { ArgumentMetadata, PipeTransform } from "@nestjs/common";
import { z } from "zod";
import { ApiException } from "./errors.js";
export interface SchemaDto {
  schema: z.ZodType;
}

export class SchemaValidationPipe implements PipeTransform<unknown> {
  transform(value: unknown, { metatype, type }: ArgumentMetadata) {
    const schema = (metatype as Partial<SchemaDto> | undefined)?.schema;
    if (!schema) {
      // Body, query and params must declare a schema even when someone adds a new controller.
      if (type === "body" || type === "query" || type === "param") {
        throw new ApiException("INTERNAL_ERROR", 500);
      }
      return value;
    }
    const result = schema.safeParse(value);
    if (!result.success) throw new ApiException("VALIDATION_FAILED", 400);
    return result.data;
  }
}

export const uuid = z.uuid();
export const languageTag = z
  .string()
  .max(35)
  .regex(/^[a-z]{2,8}(?:-[a-z0-9]{1,8})*$/i);
export const slug = z
  .string()
  .max(100)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
export const queryInteger = (max: number) =>
  z
    .string()
    .max(String(max).length)
    .regex(/^[1-9]\d*$/)
    .transform(Number)
    .pipe(z.number().int().min(1).max(max));
