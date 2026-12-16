import { useEffect, useState } from "react";
import { ChevronRight, Lightbulb, Pause, Play } from "lucide-react";
import { useI18n } from "../i18n/LanguageProvider";
import en from "../i18n/locales/en";
import { useCoreFeatures } from "./CoreFeatures";
import type { Message } from "../i18n/messages";

type Tip = Extract<Message, `lobby.tip.${string}`>;
const tips = Object.keys(en).filter((key): key is Tip =>
  key.startsWith("lobby.tip."),
);

function shuffle(previous?: Tip) {
  const deck = [...tips];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j]!, deck[i]!];
  }
  if (deck[0] === previous) {
    const j = 1 + Math.floor(Math.random() * (deck.length - 1));
    [deck[0], deck[j]] = [deck[j]!, deck[0]!];
  }
  return deck;
}

const firstDuelTip =
  "Im Duell zählt deine erste Antwort. Die Auflösung erscheint, sobald alle geantwortet haben oder die Zeit abläuft.";
const tipSeen = "mindclash.duelTipSeen";
function firstVisit() {
  try {
    return (
      !localStorage.getItem(tipSeen) &&
      !localStorage.getItem("mindclash.playedQuick")
    );
  } catch {
    return true;
  }
}

export function GameTip() {
  const { t, locale } = useI18n();
  const { training, online, checking } = useCoreFeatures();
  const [intro, setIntro] = useState(firstVisit);
  const [deck, setDeck] = useState(() => shuffle());
  const [paused, setPaused] = useState(false);
  const [hidden, setHidden] = useState(document.hidden);
  const showIntro = intro && (training || online || checking);
  const current = showIntro ? firstDuelTip : deck[0]!;
  const next = () => {
    if (showIntro) setIntro(false);
    else setDeck(deck.length > 1 ? deck.slice(1) : shuffle(deck[0]));
  };
  useEffect(() => {
    if (!showIntro || hidden || checking) return;
    try {
      localStorage.setItem(tipSeen, "1");
    } catch {
      /* Tips work without storage. */
    }
  }, [showIntro, hidden, checking]);
  useEffect(() => {
    const sync = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);

  const toggleLabel = t(paused ? "Tipps fortsetzen" : "Tipps pausieren");
  return (
    <section className="lounge-panel tip-card" data-paused={paused || hidden}>
      <div className="tip-head">
        <h2>
          <Lightbulb aria-hidden />
          {t("Spieltipp")}
        </h2>
        <button
          type="button"
          className="tip-toggle"
          title={toggleLabel}
          aria-label={toggleLabel}
          onClick={() => setPaused(!paused)}
        >
          {paused ? (
            <Play size={16} aria-hidden />
          ) : (
            <Pause size={16} aria-hidden />
          )}
        </button>
        <button
          type="button"
          title={t("Nächster Tipp")}
          aria-label={t("Nächster Tipp")}
          onClick={next}
        >
          <ChevronRight size={21} aria-hidden />
        </button>
      </div>
      <p aria-live={paused ? "polite" : "off"}>
        <span key={current}>{t(current)}</span>
      </p>
      <div className="tip-track" aria-hidden>
        <div key={locale + current} onAnimationEnd={next} />
      </div>
    </section>
  );
}
