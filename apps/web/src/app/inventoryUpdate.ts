import {
  cosmeticById,
  type ShopCommand,
  type ShopState,
} from "@mindclash/shared/game";

export function equipmentStatus(state: ShopState, itemId: string) {
  const item = cosmeticById.get(itemId);
  if (!item || (item.price && !state.owned.includes(itemId)))
    return "unconfirmed";
  if ((state.outfit[item.slot] ?? item.slot + ".classic") === item.id)
    return "equipped";
  return "owned";
}

export async function updateInventory(
  api: {
    purchase: (
      id: string,
      command: ShopCommand,
      signal: AbortSignal,
    ) => Promise<ShopState>;
    shop: (id: string, signal: AbortSignal) => Promise<ShopState>;
  },
  id: string,
  command: ShopCommand,
  signal: AbortSignal,
) {
  try {
    return await api.purchase(id, command, signal);
  } catch {
    signal.throwIfAborted();
    // A lost response may hide a committed debit. Only read back, never replay the write.
    return api.shop(id, signal);
  }
}
