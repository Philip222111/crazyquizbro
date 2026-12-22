import { useEffect, useId, useRef, useState } from "react";
import { usePanelFade } from "../design-system/usePageFeedback";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  House,
  Check,
  Coins,
  ShoppingBag,
  Shirt,
  Trophy,
  Badge,
  Backpack,
  Bot,
  Eye,
  Glasses,
  HardHat,
  Paintbrush,
  Play,
  Shield,
  Sparkles,
} from "lucide-react";
import {
  selectedVariant,
  cosmetics,
  slots,
  cosmeticById,
  type Cosmetic,
  type Slot,
} from "@mindclash/shared/game";
import { useAuth } from "../auth/AuthProvider";
import { useI18n } from "../i18n/LanguageProvider";
import { shopEstimate } from "../i18n/shopEstimate";
import { equipmentStatus } from "./inventoryUpdate";
import { previewItem, rememberPreview } from "./shopPreview";
import { useCoreFeatures } from "./CoreFeatures";
import { CoinPackArt } from "./CoinPackArt";
import { Pilot } from "./Pilot";
import { suits, useInventory, useShopAccount } from "./useInventory";
import "./flight.css";
import "./shop.css";

const categories = {
  suit: "Anzug",
  paint: "Lackierung",
  shell: "Panzerung",
  helmet: "Helm",
  back: "Rückenmodul",
  visor: "Visier",
  eyes: "Augen",
  badge: "Emblem",
  pet: "Begleiter",
  aura: "Aura",
} as const;
const icons = {
  suit: Shirt,
  paint: Paintbrush,
  shell: Shield,
  helmet: HardHat,
  back: Backpack,
  visor: Glasses,
  eyes: Eye,
  badge: Badge,
  pet: Bot,
  aura: Sparkles,
};
const first = (slot: Slot) =>
  cosmetics.find((item) => item.slot === slot && item.variant === 1)!;
const classic = (slot: Slot) => cosmeticById.get(slot + ".classic")!;
const tabs = [
  ["shop", "Itemshop", ShoppingBag],
  ["locker", "Inventar", Shirt],
  ["coins", "Coin-Vorschau", Coins],
] as const;
type Tab = (typeof tabs)[number][0];

export default function Shop() {
  const id = useShopAccount();
  return <Wardrobe key={id} id={id} />;
}
function Wardrobe({ id }: { id: string }) {
  const { state } = useAuth();
  const { t, locale } = useI18n();
  const priceId = useId();
  const { shop, pending, change, error, reload } = useInventory(id, true);
  const [params, setParams] = useSearchParams();
  const requested = params.get("tab");
  const tab =
    requested === "locker" || requested === "coins" ? requested : "shop";
  const fadePanel = usePanelFade(tab);
  const features = useCoreFeatures();
  const [choice, select] = useState<{ view: Tab; item: Cosmetic } | undefined>(
    () => {
      const resumed = previewItem(id, state.status === "guest");
      return resumed ? { view: "shop", item: resumed } : undefined;
    },
  );
  const [budget, setBudget] = useState(false);
  const [confirmation, ask] = useState<string>();
  const [saved, setSaved] = useState<ReturnType<typeof equipmentStatus>>();
  const outfit = shop?.outfit ?? {};
  const requestedItem =
    choice?.view === tab
      ? choice.item
      : tab === "locker"
        ? (cosmeticById.get(outfit.suit ?? "") ?? classic("suit"))
        : first("suit");
  const { slot } = requestedItem;
  const filters = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const list = filters.current;
    const active = list?.querySelector<HTMLButtonElement>(
      "[aria-pressed=true]",
    );
    if (list && active && list.scrollWidth > list.clientWidth) {
      list.scrollLeft =
        active.offsetLeft - (list.clientWidth - active.clientWidth) / 2;
    }
  }, [slot, tab]);
  const cost = (item: Cosmetic) => shop?.prices?.[item.id] ?? item.price;
  const owned = (item: Cosmetic) =>
    !item.price || shop?.owned.includes(item.id);
  const equipped = (item: Cosmetic) =>
    item.id === (outfit[item.slot] ?? classic(item.slot).id);
  const filtered = tab === "shop" && budget && !!shop;
  const items = cosmetics.filter(
    (item) =>
      item.slot === slot &&
      (tab === "locker"
        ? owned(item)
        : filtered
          ? !owned(item) && cost(item) <= shop.balance
          : item.price > 0),
  );
  const selected =
    filtered && !items.includes(requestedItem)
      ? (items[0] ?? cosmeticById.get(outfit[slot] ?? "") ?? classic(slot))
      : requestedItem;
  const price = cost(selected);
  const quote = [selected.id, price, shop?.balance].join("/");
  const confirm = confirmation === quote;
  const preview = { ...outfit, [slot]: selected.id };
  const suit = selectedVariant(preview, "suit");
  function pick(item: Cosmetic, view: Tab = tab) {
    select({ view, item });
    ask(undefined);
    setSaved(undefined);
  }
  function choose(category: Slot, view: Tab = tab) {
    const active = cosmeticById.get(outfit[category] ?? "");
    pick(
      view === "locker" ? (active ?? classic(category)) : first(category),
      view,
    );
  }
  function open(view: Tab) {
    setParams(view === "shop" ? {} : { tab: view }, {
      replace: true,
      preventScrollReset: true,
    });
    setBudget(false);
    choose(slot, view);
  }
  const name = (item: Cosmetic) => (item.price ? item.name : t("Standard"));
  const format = new Intl.NumberFormat(locale);
  const shortfall = price - (shop?.balance ?? 0);
  const estimate =
    shortfall > 0 && features.training
      ? shopEstimate(locale, shortfall)
      : undefined;
  const busy = pending || state.status === "initializing" || (!!id && !shop);
  const balance = shop?.balance ?? (busy ? undefined : 0);
  const coin = (value: number) => (
    <span className="credits">
      <Coins size={17} aria-hidden="true" />
      {format.format(value)}
    </span>
  );
  async function apply() {
    if (!owned(selected) && !confirm) {
      ask(quote);
      return;
    }
    const updated = await change({
      action: owned(selected) ? "equip" : "buy",
      item: selected.id,
      expectedPrice: owned(selected) ? undefined : price,
    });
    ask(undefined);
    if (updated) {
      select({ view: tab, item: selected });
      setBudget(false);
    }
    setSaved(updated && equipmentStatus(updated, selected.id));
  }
  const rules = (
    <footer className="shop-rules">
      <div>
        <h3>
          <Coins size={21} aria-hidden />
          {t("Coins erspielen")}
        </h3>
        <p>
          {t(
            "Spielziel · 8 richtige Antworten in einer Partie bringen einmalig 10 zusätzliche Coins.",
          )}
        </p>
        <p>
          {t(
            "Nach Spielende bekommst du 10 Coins pro richtiger und 4 pro falscher Antwort. In der Pyramiden-Quizshow gibt es 10 pro geschaffter Stufe.",
          )}
        </p>
        {features.training && (
          <Link
            className={
              tab === "coins"
                ? "ds-button ds-button--primary"
                : "ds-button ds-button--outline ds-button--sm"
            }
            to="/play?modus=training&goal=bonus"
            onClick={() => rememberPreview(id, selected.id)}
          >
            <Play size={17} aria-hidden />
            {t("Training · 10 Fragen")}
          </Link>
        )}
        {state.status === "guest" && (
          <p>
            {t("Als Gast behältst du Coins und Käufe nur für diese Sitzung.")}
          </p>
        )}
      </div>
    </footer>
  );
  return (
    <article className="market">
      <div className="shop-top">
        <Link to="/">
          <ArrowLeft size={17} />
          {t("Zur Startseite")}
        </Link>
        <h1>{t("Itemshop")}</h1>
      </div>
      <div className="market-tabs ds-segments">
        {tabs.map(([view, text, Icon]) => (
          <button
            key={view}
            disabled={pending}
            aria-pressed={tab === view}
            onClick={() => open(view)}
          >
            <Icon size={17} aria-hidden="true" />
            {t(text)}
          </button>
        ))}
      </div>
      <button
        className="ds-button ds-button--reward wallet"
        disabled={pending}
        onClick={() => open("coins")}
        aria-label={
          t("Coin-Guthaben") +
          " " +
          (balance === undefined ? "–" : format.format(balance)) +
          " · " +
          t("Vorschau")
        }
      >
        {balance === undefined ? "–" : coin(balance)}
        {t("Coins")}
        <span className="sr-only">{t("Vorschau")}</span>
      </button>
      {error && (
        <div role="alert" className="shop-error">
          <span>
            {error === "buy"
              ? t("Kauf unklar. Prüfe dein Inventar erneut.")
              : error === "equip"
                ? t(
                    "Änderung nicht bestätigt. Prüfe den aktuellen Stand vor dem nächsten Versuch.",
                  )
                : t("Shop nicht erreichbar. Bitte erneut laden.")}{" "}
            {shop && t("Letzter bestätigter Stand.")}
          </span>
          <button className="ds-button ds-button--outline" onClick={reload}>
            {t("Erneut laden")}
          </button>
        </div>
      )}
      {tab === "coins" ? (
        <section className="coin-panel ds-card">
          <div ref={fadePanel} className="coin-store">
            <h2>{t("Coin-Pakete")}</h2>
            <p>
              <Eye size={18} aria-hidden />
              {t("Nur Vorschau. Zahlungen sind noch nicht verfügbar.")}
            </p>
            <div>
              {[500, 1200, 2800, 6500].map((amount, n) => (
                <div key={amount} className="pack">
                  <CoinPackArt index={n} />
                  <strong>
                    {format.format(amount)} {t("Coins")}
                  </strong>
                  <span className="sr-only">{t("In Arbeit")}</span>
                </div>
              ))}
            </div>
          </div>
          {rules}
        </section>
      ) : (
        <div ref={fadePanel} className="shop-layout">
          <section
            className="dressing ds-card"
            data-suit={suit}
            aria-label={t("Anprobe")}
          >
            <div className="display-case">
              <div className="display-orbit" />
              <div className="display-pad" />
              <Pilot suit={suit} outfit={preview} />
              <div className="sr-only">
                <strong>{suits[suit]}</strong>
              </div>
            </div>
            <div className="buy-panel">
              <div aria-live="polite">
                <span>
                  {t(categories[slot])} ·{" "}
                  {equipped(selected) ? t("Ausgerüstet") : t("Anprobe")}
                </span>
                <div className="item-name">
                  <h2>{name(selected)}</h2>
                  {!owned(selected) && (
                    <strong id={priceId}>
                      {coin(price)} {t("Coins")}
                    </strong>
                  )}
                </div>
              </div>
              {saved && (
                <span className="purchase-saved" role="status">
                  {saved === "equipped"
                    ? t("Ausrüstung gespeichert.")
                    : saved === "owned"
                      ? t("Im Inventar. Zum Tragen bitte anlegen.")
                      : t(
                          "Änderung nicht bestätigt. Prüfe den aktuellen Stand vor dem nächsten Versuch.",
                        )}
                </span>
              )}
              {error ? null : busy ? (
                <span>{t("Wird geladen …")}</span>
              ) : equipped(selected) ? (
                <>
                  <strong className="wearing">
                    <Check size={18} />
                    {t("Ausgerüstet")}
                  </strong>
                  <Link className="ds-button ds-button--outline" to="/">
                    <House size={18} aria-hidden />
                    {t("Zur Startseite")}
                  </Link>
                </>
              ) : !owned(selected) && shortfall > 0 ? (
                <>
                  <div className="missing">
                    {t("Fehlende Coins")} {coin(shortfall)}
                  </div>
                  {estimate && (
                    <p className="shop-estimate" aria-live="polite">
                      <strong>{estimate.games}</strong>
                      {estimate.assumption} · {estimate.coins} {t("Coins")}
                    </p>
                  )}
                  {(features.training || features.online) && (
                    <Link
                      className="ds-button ds-button--primary shop-buy"
                      to={
                        features.training
                          ? "/play?modus=training&goal=bonus"
                          : "/play"
                      }
                      onClick={() => rememberPreview(id, selected.id)}
                    >
                      <Trophy size={17} />
                      {t("Coins erspielen")}
                    </Link>
                  )}
                </>
              ) : (
                <>
                  {!owned(selected) && shop && (
                    <span className="remaining-budget">
                      {t("Guthaben nach dem Kauf")} {coin(shop.balance - price)}
                    </span>
                  )}
                  <button
                    className="ds-button ds-button--primary shop-buy"
                    aria-describedby={owned(selected) ? undefined : priceId}
                    onClick={() => void apply()}
                  >
                    <ShoppingBag size={18} aria-hidden />
                    {owned(selected)
                      ? t("Anlegen")
                      : confirm
                        ? t("Kauf bestätigen")
                        : t("Kaufen und anlegen")}
                  </button>
                  {confirm && (
                    <button
                      className="ds-button ds-button--outline withdraw"
                      onClick={() => ask(undefined)}
                    >
                      {t("Abbrechen")}
                    </button>
                  )}
                </>
              )}
            </div>
          </section>
          <section
            className="shop-catalog ds-card"
            aria-label={t(tab === "locker" ? "Inventar" : "Itemshop")}
          >
            <div
              className="filters"
              role="group"
              aria-label={t("Kategorie")}
              ref={filters}
            >
              <strong>{t("Kategorie")}</strong>
              {slots.map((category) => {
                const Icon = icons[category];
                return (
                  <button
                    key={category}
                    disabled={pending}
                    aria-pressed={category === slot}
                    onClick={() => choose(category)}
                  >
                    <Icon size={19} aria-hidden />
                    {t(categories[category])}
                  </button>
                );
              })}
            </div>
            <div className="shop-products">
              <div className="product-heading">
                <h2>{t(categories[slot])}</h2>
                {tab === "shop" && shop && (
                  <label className="budget-filter">
                    <input
                      type="checkbox"
                      checked={budget}
                      disabled={pending}
                      onChange={(event) => {
                        setBudget(event.currentTarget.checked);
                        pick(selected);
                      }}
                    />
                    {t("Nur bezahlbare, neue Items")}
                    <span aria-live="polite">{items.length}</span>
                  </label>
                )}
              </div>
              {filtered && !items.length && (
                <p role="status">
                  {t(
                    "Kein neues Item in dieser Kategorie passt zu deinem Guthaben.",
                  )}
                </p>
              )}
              <div className="item-grid">
                {items.map((item) => (
                  <button
                    type="button"
                    className="item-tile"
                    data-item={item.id}
                    data-suit={slot === "suit" ? item.variant : suit}
                    key={item.id}
                    disabled={pending}
                    aria-pressed={item.id === selected.id}
                    onClick={() => pick(item)}
                  >
                    <span className="tile-art" data-tone={item.variant % 5}>
                      <Pilot
                        focus={item.price ? slot : undefined}
                        suit={slot === "suit" ? item.variant : suit}
                        outfit={{ ...outfit, [slot]: item.id }}
                      />
                      {item.id === selected.id && (
                        <Check
                          className="tile-selected"
                          size={27}
                          aria-hidden
                        />
                      )}
                    </span>
                    <span className="tile-meta">
                      <strong>{name(item)}</strong>
                      {equipped(item) ? (
                        <span>
                          <Check size={15} />
                          {t("Ausgerüstet")}
                        </span>
                      ) : owned(item) ? (
                        <span>{t("Gekauft")}</span>
                      ) : (
                        coin(cost(item))
                      )}
                    </span>
                  </button>
                ))}
                {tab === "locker" && items.length === 1 && (
                  <div className="locker-empty">
                    <Shirt size={30} aria-hidden />
                    <p>{t("Noch keine Extras in dieser Kategorie.")}</p>
                    <button
                      type="button"
                      className="ds-button ds-button--outline ds-button--sm"
                      disabled={pending}
                      onClick={() => open("shop")}
                    >
                      {t("Itemshop")}
                      <ArrowRight size={16} aria-hidden />
                    </button>
                  </div>
                )}
              </div>
              {rules}
            </div>
          </section>
        </div>
      )}
    </article>
  );
}
