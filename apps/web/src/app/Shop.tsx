import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Check,
  Coins,
  ShoppingBag,
  Shirt,
  Trophy,
  Plus,
  Clock3,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import {
  cosmetics,
  slots,
  cosmeticById,
  type Cosmetic,
  type Slot,
} from "@mindclash/shared/game";
import { useAuth } from "../auth/AuthProvider";
import { useI18n } from "../i18n/LanguageProvider";
import { Pilot } from "./Pilot";
import {
  initialSuit,
  suits,
  useInventory,
  useShopAccount,
} from "./useInventory";
import "./flight.css";
import "./shop.css";

const categories = {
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
const first = (slot: Slot) =>
  cosmetics.find((item) => item.slot === slot && item.variant === 1)!;
const classic = (slot: Slot) => cosmeticById.get(slot + ".classic")!;
const tabs = [
  ["shop", "Itemshop", ShoppingBag],
  ["locker", "Inventar", Shirt],
  ["coins", "Coins kaufen", Coins],
] as const;
type Tab = (typeof tabs)[number][0];

export default function Shop() {
  const id = useShopAccount();
  return <Wardrobe key={id} id={id} />;
}
function Wardrobe({ id }: { id: string }) {
  const { state } = useAuth();
  const { t, locale } = useI18n();
  const { shop, pending, change, error, reload } = useInventory(id);
  const [tab, setTab] = useState<Tab>("shop");
  const [selected, select] = useState<Cosmetic>(() => first("helmet"));
  const [confirm, ask] = useState(false);
  const [saved, setSaved] = useState(false);
  const key =
    "mindclash.suit." + (state.status === "authenticated" ? id : "guest");
  const [suit, setSuit] = useState(() => initialSuit(key));
  function cycle(step: number) {
    const next = (suit + step + suits.length) % suits.length;
    setSuit(next);
    try {
      localStorage.setItem(key, suits[next]!);
    } catch {
      /* Only this visit. */
    }
  }
  const { slot, price } = selected;
  const outfit = shop?.outfit ?? {};
  const owned = (item: Cosmetic) =>
    !item.price || shop?.owned.includes(item.id);
  const equipped = (item: Cosmetic) =>
    item.id === (outfit[item.slot] ?? classic(item.slot).id);
  const preview = { ...outfit, [slot]: selected.id };
  function pick(item: Cosmetic) {
    select(item);
    ask(false);
    setSaved(false);
  }
  function choose(category: Slot, view = tab) {
    const active = cosmeticById.get(outfit[category] ?? "");
    pick(view === "locker" ? (active ?? classic(category)) : first(category));
  }
  function open(view: Tab) {
    setTab(view);
    choose(slot, view);
  }
  const items = cosmetics.filter(
    (item) =>
      item.slot === slot && (tab === "locker" ? owned(item) : item.price > 0),
  );
  const name = (item: Cosmetic) => (item.price ? item.name : t("Standard"));
  const format = new Intl.NumberFormat(locale);
  const shortfall = price - (shop?.balance ?? 0);
  const busy = pending || state.status === "initializing" || (!!id && !shop);
  const coin = (value: number) => (
    <span className="credits">
      <Coins size={17} aria-hidden="true" />
      {format.format(value)}
    </span>
  );
  async function apply() {
    if (!owned(selected) && !confirm) {
      ask(true);
      return;
    }
    const ok = await change({
      action: owned(selected) ? "equip" : "buy",
      item: selected.id,
    });
    ask(false);
    setSaved(ok);
  }
  return (
    <article className="market">
      <div className="shop-top">
        <Link to="/">
          <ArrowLeft size={17} />
          {t("Zur Lobby")}
        </Link>
        <button
          className="wallet"
          disabled={pending}
          onClick={() => open("coins")}
          aria-label={
            t("Coin-Guthaben") +
            " " +
            (shop?.balance ?? (id ? "–" : 0)) +
            " · " +
            t("Coins kaufen")
          }
        >
          {!shop && id ? "–" : coin(shop?.balance ?? 0)}
          <Plus size={16} />
        </button>
      </div>
      <div className="market-title">
        <h1>{t("Itemshop")}</h1>
        <div className="market-tabs">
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
      </div>
      {error && (
        <div role="alert" className="shop-error">
          {t("Shop nicht erreichbar. Bitte erneut laden.")}{" "}
          <button className="ds-button" onClick={reload}>
            {t("Erneut laden")}
          </button>
        </div>
      )}
      {tab === "coins" ? (
        <section className="coin-store">
          <h2>{t("Coin-Pakete")}</h2>
          <p>{t("Nur Vorschau. Zahlungen sind noch nicht verfügbar.")}</p>
          <div>
            {[500, 1200, 2800, 6500].map((amount, n) => (
              <div key={amount} className="pack">
                <div aria-hidden="true">
                  {Array.from({ length: n + 1 }, (_, i) => (
                    <Coins
                      key={i}
                      size={62}
                      style={{
                        transform:
                          "translate(" +
                          (i - n / 2) * 19 +
                          "px," +
                          Math.abs(i - n / 2) * 12 +
                          "px) rotate(" +
                          (i - n / 2) * 22 +
                          "deg)",
                      }}
                    />
                  ))}
                </div>
                <strong>{format.format(amount)} {t("Coins")}</strong>
                <span>
                  <Clock3 size={16} />
                  {t("In Arbeit")}
                </span>
              </div>
            ))}
          </div>
        </section>
      ) : (
        <div className="shop-layout">
          <section
            className="dressing"
            data-suit={suit}
            aria-label={t("Anprobe")}
          >
            <div className="display-case">
              <div className="display-orbit" />
              <div className="display-pad" />
              <Pilot suit={suit} outfit={preview} />
              <div className="suit-switch">
                <button
                  onClick={() => cycle(-1)}
                  aria-label={t("Vorheriger Anzug")}
                >
                  <ChevronLeft />
                </button>
                <strong>{suits[suit]}</strong>
                <button
                  onClick={() => cycle(1)}
                  aria-label={t("Nächster Anzug")}
                >
                  <ChevronRight />
                </button>
              </div>
            </div>
            <div className="buy-panel">
              <div aria-live="polite">
                <span>
                  {t(categories[slot])} ·{" "}
                  {equipped(selected) ? t("Ausgerüstet") : t("Anprobe")}
                </span>
                <h2>{name(selected)}</h2>
              </div>
              {saved && (
                <span className="purchase-saved" role="status">
                  {t("Ausrüstung gespeichert.")}
                </span>
              )}
              {error ? null : busy ? (
                <span>{t("Wird geladen …")}</span>
              ) : equipped(selected) ? (
                <strong className="wearing">
                  <Check size={18} />
                  {t("Ausgerüstet")}
                </strong>
              ) : !owned(selected) && shortfall > 0 ? (
                <>
                  <div className="missing">
                    {t("Fehlende Coins")} {coin(shortfall)}
                  </div>
                  <Link className="shop-buy" to="/play?modus=training">
                    <Trophy size={17} />
                    {t("Coins erspielen")}
                  </Link>
                </>
              ) : (
                <>
                  <button className="shop-buy" onClick={() => void apply()}>
                    {owned(selected)
                      ? t("Anlegen")
                      : confirm
                        ? t("Kauf bestätigen")
                        : t("Kaufen und anlegen")}{" "}
                    {!owned(selected) && coin(price)}
                  </button>
                  {confirm && (
                    <button className="withdraw" onClick={() => ask(false)}>
                      {t("Abbrechen")}
                    </button>
                  )}
                </>
              )}
            </div>
          </section>
          <section
            className="shop-catalog"
            aria-label={t(tab === "locker" ? "Inventar" : "Itemshop")}
          >
            <div className="filters">
              {slots.map((category) => (
                <button
                  key={category}
                  disabled={pending}
                  aria-pressed={category === slot}
                  onClick={() => choose(category)}
                >
                  {t(categories[category])}
                </button>
              ))}
            </div>
            <div className="item-grid">
              {items.map((item) => (
                <button
                  type="button"
                  className="item-tile"
                  data-item={item.id}
                  data-suit={suit}
                  key={item.id}
                  disabled={pending}
                  aria-pressed={item.id === selected.id}
                  onClick={() => pick(item)}
                >
                  <span className="tile-art" data-tone={item.variant % 5}>
                    <Pilot
                      focus={item.price ? slot : undefined}
                      suit={suit}
                      outfit={{ ...outfit, [slot]: item.id }}
                    />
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
                      coin(item.price)
                    )}
                  </span>
                </button>
              ))}
            </div>
            {tab === "locker" && items.length === 1 && (
              <p>{t("Noch keine Extras in dieser Kategorie.")}</p>
            )}
          </section>
        </div>
      )}
      <footer className="shop-rules">
        <Coins size={23} />
        <div>
          <strong>{t("Coins erspielen")}</strong>
          <p>
            {t(
              "Nach Spielende bekommst du 10 Coins pro richtiger und 4 pro falscher Antwort. In der Pyramiden-Quizshow gibt es 10 pro geschaffter Stufe.",
            )}
          </p>
          {state.status === "guest" && (
            <p>
              {t("Als Gast behältst du Coins und Käufe nur für diese Sitzung.")}
            </p>
          )}
        </div>
      </footer>
    </article>
  );
}
