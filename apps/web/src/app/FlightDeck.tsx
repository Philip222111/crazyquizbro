import { selectedVariant } from "@mindclash/shared/game";
import { Shirt, Play, UserRound, Coins, Swords } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { QuickPlay } from "./QuickPlay";
import { useI18n } from "../i18n/LanguageProvider";
import { useCoreFeatures } from "./CoreFeatures";
import { CoreProgress, GuestResult } from "./CoreOnlinePages";
import { Daily } from "./Daily";
import { LaunchSite } from "./LaunchSite";
import "./flight.css";

import { useInventory, useShopAccount, suits } from "./useInventory";
import { colors } from "./Gear";

export function FlightDeck({ name }: { name: string }) {
  const { t } = useI18n();
  const { state } = useAuth();
  const { training, online } = useCoreFeatures();
  const account = useShopAccount();
  const { shop } = useInventory(account);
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
      <section className="flight-info lounge-panel">
        <div className="duel-label">
          <Swords aria-hidden />
          {t("Schnellduell")}
        </div>
        <h1 id="core-hero">{t("Bereit zum Abheben?")}</h1>
        {training ? (
          <QuickPlay />
        ) : online ? (
          <Link className="ds-button ds-button--primary" to="/play">
            <Play aria-hidden />
            {t("Spielen")}
          </Link>
        ) : (
          <Link to="/universe">{t("Wissenswelten")}</Link>
        )}
      </section>
      <div className="flight-center">
        <LaunchSite suit={suit} outfit={shop?.outfit ?? {}} />
        <strong className="suit-name">{suits[suit]}</strong>
        <Link
          className="locker ds-button ds-button--outline"
          to="/shop?tab=locker"
          aria-label={t("Anzug") + " · " + suits[suit] + " · " + t("Inventar")}
        >
          <Shirt size={19} aria-hidden />
          <span>{t("Outfit anpassen")}</span>
        </Link>
      </div>
      <Daily account={state.status === "authenticated" ? account : "guest"} />
      <footer className="flight-account">
        {state.status === "authenticated" ? (
          <>
            <Link className="pilot-name" to="/profile">
              <UserRound size={17} aria-hidden />
              <bdi>{name}</bdi>
            </Link>
            <CoreProgress compact />
          </>
        ) : state.status === "guest" ? (
          <GuestResult key={account} account={account} />
        ) : null}
        {shop && (
          <Link className="ds-button ds-button--reward shop-entry" to="/shop">
            <Coins aria-hidden size={17} />
            {shop.balance} {t("Coins")}
          </Link>
        )}
      </footer>
    </section>
  );
}
