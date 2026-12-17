import { cosmeticById } from "@mindclash/shared/game";
const key = "mindclash.shopPreview";

export function rememberPreview(account: string, item: string) {
  try {
    sessionStorage.setItem(key, JSON.stringify({ account, item }));
  } catch {
    /* Training still works without tab storage. */
  }
}

export function previewItem(account: string, guest: boolean) {
  try {
    const value: unknown = JSON.parse(sessionStorage.getItem(key) ?? "null");
    if (
      !value ||
      typeof value !== "object" ||
      !("account" in value) ||
      !("item" in value) ||
      typeof value.item !== "string"
    )
      return;
    // A first-time guest gets an account ID only on starting training.
    if (value.account !== account && !(guest && value.account === "")) return;
    const item = cosmeticById.get(value.item);
    return item?.price ? item : undefined;
  } catch {
    return undefined;
  }
}
