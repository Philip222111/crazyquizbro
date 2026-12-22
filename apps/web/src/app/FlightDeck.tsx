import { selectedVariant } from "@mindclash/shared/game";
import {
  CircleCheck,
  Shirt,
  Play,
  UserRound,
  ChevronRight,
  LogIn,
  Coins,
  Swords,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { Button } from "../components/ui";
import { QuickPlay } from "./QuickPlay";
import { useI18n } from "../i18n/LanguageProvider";
import { useCoreFeatures } from "./CoreFeatures";
import { lazy, Suspense } from "react";
import { Daily } from "./Daily";
import { LaunchSite } from "./LaunchSite";
import "./flight.css";

import {
  useInventory,
  useOutfitReturn,
  useShopAccount,
  suits,
} from "./useInventory";
import { colors } from "./Gear";

const CoreProgress = lazy(async () => ({
  default: (await import("./CoreOnlinePages")).CoreProgress,
}));
const GuestResult = lazy(async () => ({
  default: (await import("./CoreOnlinePages")).GuestResult,
}));

export function FlightDeck({ name }: { name: string }) {
  const { t } = useI18n();
  const { state, refresh } = useAuth();
  const { training, online, checking, failed, reload } = useCoreFeatures();
  const account = useShopAccount();
  const { shop, error, reload: reloadShop } = useInventory(account);
  const newOutfit = useOutfitReturn(account, shop);
  const suit = selectedVariant(shop?.outfit ?? {}, "suit");
  return (
    <section
      className="flight"
      style={colors(shop?.outfit ?? {})}
      data-suit={suit}
      onPointerMove={({ currentTarget, clientX, pointerType }) => {
        if (
          pointerType !== "mouse" ||
          matchMedia("(prefers-reduced-motion: reduce)").matches ||
          !currentTarget.closest('[data-motion-level="full"]')
        )
          return;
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
      <section className="flight-info">
        <div className="flight-heading">
          <div className="duel-label">
            <Swords aria-hidden />
            {t(training && !failed ? "Schnellduell" : "Spielen")}
          </div>
          <h1 id="core-hero">{t("Bereit zum Abheben?")}</h1>
        </div>
        {checking ? (
          <p role="status">{t("Wird geladen …")}</p>
        ) : failed ? (
          <div role="alert">
            <p>{t("Die Spielmodi konnten nicht geladen werden.")}</p>
            <Button onClick={reload}>{t("Erneut laden")}</Button>
          </div>
        ) : state.status === "error" ? (
          <div role="alert">
            <p>{t("Die Sitzung konnte nicht geprüft werden.")}</p>
            <Button onClick={() => void refresh()}>{t("Erneut prüfen")}</Button>
          </div>
        ) : training ? (
          <QuickPlay />
        ) : online ? (
          <Link className="ds-button ds-button--primary" to="/play">
            <Play aria-hidden />
            {t("Spielen")}
          </Link>
        ) : (
          <>
            <p role="status">
              {t("Derzeit sind keine Spielmodi freigeschaltet.")}
            </p>
            <Link to="/universe">{t("Wissenswelten")}</Link>
          </>
        )}
      </section>
      <div className="flight-center" data-new-outfit={newOutfit}>
        <LaunchSite suit={suit} outfit={shop?.outfit ?? {}} />
        <strong className="suit-name">
          {newOutfit && (
            <span role="status">
              <CircleCheck size={18} aria-hidden />
              <span className="sr-only">{t("Ausgerüstet")}</span>
            </span>
          )}
          {suits[suit]}
        </strong>
        <Link
          className="locker ds-button ds-button--outline ds-button--sm"
          to="/shop?tab=locker"
          aria-label={
            t("Outfit anpassen") +
            " · " +
            t("Anzug") +
            " · " +
            suits[suit] +
            " · " +
            t("Inventar")
          }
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
              <UserRound size={23} aria-hidden />
              <bdi>{name}</bdi>
              <ChevronRight size={18} aria-hidden />
            </Link>
            <Suspense fallback={null}>
              <CoreProgress compact />
            </Suspense>
          </>
        ) : state.status === "guest" ? (
          <>
            <div className="flight-guest">
              <UserRound aria-hidden />
              <div>
                <h3>{t("Du spielst als Gast")}</h3>
                {account ? (
                  <Suspense fallback={null}>
                    <GuestResult key={account} account={account} />
                  </Suspense>
                ) : (
                  <span>{t("Melde dich für deine Spielstatistik an.")}</span>
                )}
              </div>
            </div>
            <div className="ds-actions">
              <Link className="ds-button ds-button--ghost" to="/register">
                {t("Konto erstellen")}
              </Link>
              <Link className="ds-button ds-button--outline" to="/login">
                <LogIn size={19} aria-hidden />
                {t("Anmelden")}
              </Link>
            </div>
          </>
        ) : null}
        {error && (
          <div role="alert">
            {t("Shop nicht erreichbar. Bitte erneut laden.")}{" "}
            {shop && t("Letzter bestätigter Stand.")}
            <Button variant="outline" onClick={reloadShop}>
              {t("Erneut laden")}
            </Button>
          </div>
        )}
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
