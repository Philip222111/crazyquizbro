import { selectedVariant } from "@mindclash/shared/game";
import { Shirt, Play, UserRound, Coins } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { QuickPlay } from "./QuickPlay";
import { useI18n } from "../i18n/LanguageProvider";
import { useCoreFeatures } from "./CoreFeatures";
import { CoreProgress, GuestResult } from "./CoreOnlinePages";
import { LaunchSite } from "./LaunchSite";
import type { OrbitMode } from "./Orbit";
import "./flight.css";

import { useInventory, useShopAccount, suits } from "./useInventory";
import { colors } from "./Gear";

export function FlightDeck({ mode, name }: { mode: OrbitMode; name: string }) {
  const { t } = useI18n();
  const { state } = useAuth();
  const { training, online } = useCoreFeatures();
  const { shop } = useInventory(useShopAccount());
  const suit = selectedVariant(shop?.outfit ?? {}, "suit");
  return (
    <section
      className="flight"
      style={colors(shop?.outfit ?? {})}
      data-suit={suit}
      onPointerMove={({ currentTarget, clientX, pointerType }) => {
        if (pointerType !== "mouse") return;
        const { left, width } = currentTarget.getBoundingClientRect();
        currentTarget.style.setProperty(
          "--drift",
          Math.round((0.5 - (clientX - left) / width) * 16) + "px",
        );
      }}
      onPointerLeave={({ currentTarget }) =>
        currentTarget.style.removeProperty("--drift")
      }
      aria-labelledby="core-hero"
    >
      <LaunchSite mode={mode} suit={suit} outfit={shop?.outfit ?? {}} />
      <div className="flight-info">
        <div className="flight-account">
          <div className="pilot-name">
            <UserRound size={16} aria-hidden="true" />
            <bdi>{name}</bdi>
          </div>
          {shop && (
            <Link className="shop-entry" to="/shop">
              <Coins aria-hidden="true" size={16} />
              {shop.balance} {t("Coins")}
            </Link>
          )}
        </div>
        <h1 id="core-hero">{t("Wie viel weisst du wirklich?")}</h1>
        {state.status === "authenticated" ? (
          <CoreProgress compact />
        ) : state.status === "guest" ? (
          <GuestResult
            key={state.trainingPlayer?.id ?? ""}
            account={state.trainingPlayer?.id ?? ""}
          />
        ) : null}
        {training ? (
          <QuickPlay />
        ) : (
          online && (
            <Link className="ds-button ds-button--primary" to="/play">
              <Play size={18} aria-hidden="true" />
              {t("Spielen")}
            </Link>
          )
        )}
      </div>
      <Link
        className="locker"
        to="/shop?tab=locker"
        aria-label={t("Anzug") + " · " + suits[suit] + " · " + t("Inventar")}
      >
        <Shirt size={17} aria-hidden="true" />
        <span>{suits[suit]}</span>
      </Link>
    </section>
  );
}
