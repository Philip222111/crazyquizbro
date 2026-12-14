import { useState, useEffect, useRef } from "react";
import type { ShopCommand, ShopState } from "@mindclash/shared/game";
import { useAuth } from "../auth/AuthProvider";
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
export function initialSuit(key: string) {
  try {
    return Math.max(0, suits.indexOf(localStorage.getItem(key) ?? ""));
  } catch {
    return 0;
  }
}
export function useInventory(id: string) {
  const [current, setCurrent] = useState<{
    id: string;
    shop?: ShopState;
    error?: boolean;
  }>();
  const [pending, setPending] = useState(false);
  const [attempt, retry] = useState(0);
  const active = useRef<AbortController | null>(null);
  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();
    active.current = controller;
    void coreApi.shop(id, controller.signal).then(
      (shop) => {
        if (!controller.signal.aborted) setCurrent({ id, shop });
      },
      () => {
        if (!controller.signal.aborted) setCurrent({ id, error: true });
      },
    );
    return () => {
      active.current?.abort();
      active.current = null;
    };
  }, [id, attempt]);
  async function change(command: ShopCommand) {
    if (pending || !id || current?.id !== id || !current.shop) return false;
    active.current?.abort();
    const controller = new AbortController();
    active.current = controller;
    setPending(true);
    try {
      const shop = await coreApi.purchase(id, command, controller.signal);
      if (!controller.signal.aborted) {
        setCurrent({ id, shop });
        return true;
      }
    } catch {
      if (!controller.signal.aborted) setCurrent({ id, error: true });
    } finally {
      if (!controller.signal.aborted) setPending(false);
    }
    return false;
  }
  return {
    shop: current?.id === id ? current.shop : undefined,
    error: current?.id === id && current.error,
    change,
    pending,
    reload: () => {
      setCurrent(undefined);
      retry((n) => n + 1);
    },
  };
}
