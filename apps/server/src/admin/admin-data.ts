import { ApiException } from "../common/errors.js";
export const pageSize = 25;
export const windowFor = (page: number) => ({
  skip: (page - 1) * pageSize,
  take: pageSize + 1,
});
export function pageResult<T>(items: T[], page: number) {
  return {
    items: items.slice(0, pageSize),
    page,
    hasNext: items.length > pageSize,
  };
}
export function found<T>(row: T | null): T {
  if (row === null) throw new ApiException("RESOURCE_NOT_FOUND", 404);
  return row;
}
export const newest = [{ createdAt: "desc" }, { id: "desc" }] as const;
