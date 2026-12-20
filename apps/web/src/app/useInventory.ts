import { useState, useEffect, useRef } from "react";
import type { ShopCommand, ShopState } from "@mindclash/shared/game";
import { useAuth } from "../auth/AuthProvider";
import { equipmentStatus, updateInventory } from "./inventoryUpdate";
import { coreApi } from "./core-api";

export function useShopAccount() {
  const { state } = useAuth();
  return state.status === "authenticated"
    ? state.user.id
    : state.status === "guest"
      ? (state.trainingPlayer?.id ?? "")
      : "";
}
export const suits = ["Nova", "Ion", "Lynx"];
type Inventory = {
  id: string;
  shop?: ShopState;
  error?: "read" | "buy" | "equip";
};
// Only the latest account can supply a fallback while navigating from shop to lobby.
let confirmed: { id: string; shop: ShopState } | undefined;

// Only celebrate an item confirmed by a write in this tab. A later visit or
// another account must never inherit the previous player's acknowledgement.
let equipped: { id: string; item: string } | undefined;

export function useOutfitReturn(id: string, shop?: ShopState) {
  const [arrival, setArrival] = useState<typeof equipped>();
  useEffect(() => {
    if (!shop || !equipped || id !== equipped.id) return;
    setArrival(equipped);
    equipped = undefined;
  }, [shop, id]);
  return Boolean(
    shop &&
    id &&
    arrival?.id === id &&
    equipmentStatus(shop, arrival.item) === "equipped",
  );
}

export function useInventory(id: string, watchPurchases = false) {
  const [current, setCurrent] = useState<Inventory>();
  const [pending, setPending] = useState(false);
  const [attempt, retry] = useState(0);
  const active = useRef<AbortController | null>(null);
  const channel = useRef<BroadcastChannel | null>(null);
  const writing = useRef(false);
  const recheck = useRef(false);

  useEffect(() => {
    if (!id || !watchPurchases) return;
    function refresh() {
      // A concurrent write must finish before a newer inventory is requested.
      if (writing.current) recheck.current = true;
      else retry((n) => n + 1);
    }
    function visible() {
      if (document.visibilityState === "visible") refresh();
    }
    try {
      channel.current = new BroadcastChannel("mindclash.inventory");
      channel.current.onmessage = refresh;
    } catch {
      // Privacy settings can block cross-tab messaging. Recheck on return.
    }
    document.addEventListener("visibilitychange", visible);
    return () => {
      channel.current?.close();
      channel.current = null;
      document.removeEventListener("visibilitychange", visible);
      recheck.current = false;
      writing.current = false;
    };
  }, [id, watchPurchases]);

  useEffect(() => {
    if (confirmed?.id !== id) confirmed = undefined;
    if (equipped?.id !== id) equipped = undefined;
    setCurrent(undefined);
    setPending(false);
    if (!id) return;
    const controller = new AbortController();
    active.current = controller;
    void coreApi
      .shop(id, controller.signal)
      .then(
        (shop) => {
          if (controller.signal.aborted) return;
          confirmed = { id, shop };
          setCurrent(confirmed);
        },
        () => {
          if (controller.signal.aborted) return;
          setCurrent({
            id,
            shop: confirmed?.id === id ? confirmed.shop : undefined,
            error: "read",
          });
        },
      )
      .finally(() => {
        if (active.current === controller) active.current = null;
      });
    return () => {
      active.current?.abort();
      active.current = null;
    };
  }, [id, attempt]);

  async function change(command: ShopCommand) {
    if (
      active.current ||
      !id ||
      current?.id !== id ||
      !current.shop ||
      current.error
    )
      return;
    const controller = new AbortController();
    active.current = controller;
    writing.current = true;
    setPending(true);
    try {
      const shop = await updateInventory(
        coreApi,
        id,
        command,
        controller.signal,
      );
      if (controller.signal.aborted) return;
      confirmed = { id, shop };
      if (equipmentStatus(shop, command.item) === "equipped")
        equipped = { id, item: command.item };
      setCurrent(confirmed);
      return shop;
    } catch {
      if (!controller.signal.aborted)
        setCurrent({ ...current, error: command.action });
    } finally {
      if (active.current === controller) {
        active.current = null;
        writing.current = false;
        // Only signal invalidation. No identity, balance or item leaves this tab.
        channel.current?.postMessage("refresh");
        if (recheck.current) {
          recheck.current = false;
          retry((n) => n + 1);
        }
        setPending(false);
      }
    }
  }
  return {
    shop: current?.id === id ? current.shop : undefined,
    error: current?.id === id ? current.error : undefined,
    pending,
    change,
    reload: () => {
      if (!active.current) retry((n) => n + 1);
    },
  };
}
