import { useAuth } from "../auth/AuthProvider";
import { Button, IconButton } from "../components/ui";
import { ModeBest } from "../training/Progress";
import { useLearning } from "../training/useLearning";
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  Lightbulb,
  CircleHelp,
  Check,
  ChevronRight,
  X,
  LockKeyhole,
  Pyramid,
  Swords,
  Trophy,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useEffect, useRef } from "react";
import { useI18n } from "../i18n/LanguageProvider";
import { useCoreFeatures } from "./CoreFeatures";
import { modeNames, type Mode } from "./playMode";
import "./mode-gallery.css";

export const modes = [
  ["training", modeNames.training, "Solo oder gegen 1–3 Bots", Bot],
  ["unranked", modeNames.unranked, "1v1 bis 4v4 · Ohne Wertung", Swords],
  ["ranked", modeNames.ranked, "1v1 bis 4v4 · Mit Wertung", Trophy],
  ["pyramid", modeNames.pyramid, "1–10 Spieler · 15 Stufen", Pyramid],
] as const;

const guideText = {
  pyramid: "Beantworte 15 Fragen und sichere deinen Gewinn rechtzeitig.",
  training: "Spiele allein oder gegen Bots. Du kannst als Gast starten.",
  unranked: "Spiele im Team oder erstelle eine private Lobby.",
  ranked: "Sammle mit einem öffentlichen Profil Rangpunkte.",
} as const;

function useAvailableModes() {
  const features = useCoreFeatures();
  return modes.filter(([id]) =>
    id === "training" ? features.training : features.online,
  );
}

export function ModeHeading({ selected }: { selected?: Mode }) {
  const guide = useRef<HTMLDetailsElement>(null);
  const { t } = useI18n();
  const { state } = useAuth();
  function closeGuide() {
    if (guide.current) {
      guide.current.open = false;
      guide.current.querySelector("summary")?.focus();
    }
  }
  useEffect(() => {
    function dismiss(event: Event) {
      const panel = guide.current;
      if (
        panel?.open &&
        event.target instanceof Node &&
        !panel.contains(event.target)
      )
        panel.open = false;
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, []);
  const available = useAvailableModes().sort(
    ([a], [b]) => Number(b === "pyramid") - Number(a === "pyramid"),
  );
  const { online, training } = useCoreFeatures();
  return (
    <header className="play-title">
      {selected && online && (
        <Link to="/play" data-sound="back" aria-label={t("Modus wechseln")}>
          <ArrowLeft size={20} aria-hidden="true" />
          <span>{t("Modus wechseln")}</span>
        </Link>
      )}
      <h1>{t(selected ? modeNames[selected] : "Wähle deinen Spielmodus")}</h1>
      <details
        ref={guide}
        hidden={!available.length}
        className="play-guide"
        onKeyDown={(event) => {
          if (event.key === "Escape" && event.currentTarget.open) {
            closeGuide();
          }
        }}
      >
        <summary
          className="ds-button ds-button--outline"
          aria-label={t("So spielst du")}
        >
          <CircleHelp aria-hidden="true" size={19} />
          <span>{t("So spielst du")}</span>
        </summary>
        <div
          className="play-instructions"
          tabIndex={0}
          role="region"
          aria-label={t("So spielst du")}
        >
          <div className="guide-heading">
            <h2>{t("So spielst du")}</h2>
            <IconButton
              variant="outline"
              className="ds-button--sm"
              data-sound="menuClose"
              label={t("Schliessen")}
              onClick={closeGuide}
            >
              <X aria-hidden size={19} />
            </IconButton>
          </div>
          {state.status === "guest" && training && online && (
            <p>
              {t(
                "Wähle Training für eine Runde als Gast oder melde dich für ein Duell an.",
              )}
            </p>
          )}
          <ul>
            {available.map(([id, title]) => (
              <li key={id} data-choice={id}>
                <span className="choice-art" aria-hidden="true" />
                <span>
                  <strong>{t(title)}</strong> {t(guideText[id])}
                </span>
              </li>
            ))}
          </ul>
          <p>
            {t(
              "Im Duell zählt deine erste Antwort. Die Auflösung erscheint, sobald alle geantwortet haben oder die Zeit abläuft.",
            )}
          </p>
          <Button data-sound="menuClose" onClick={closeGuide}>
            {t("Modus wählen")}
            <ArrowRight size={18} aria-hidden />
          </Button>
        </div>
      </details>
    </header>
  );
}

export function ModeGallery({ selected }: { selected?: Mode }) {
  const stats = useLearning(!selected);
  const { state } = useAuth();
  const guest = state.status !== "authenticated";
  const { t } = useI18n();
  const tag = {
    training: guest ? t("Ohne Konto spielbar") : t("In deinem Tempo"),
    unranked: guest ? t("Mit Konto") : t("Freies Duell"),
    ranked: guest ? t("Öffentliches Profil nötig") : t("Ranglistenduell"),
    pyramid: guest ? t("Mit Konto") : t("Quizshow"),
  };
  const rail = {
    training: t("Solo oder 1–3 Bots"),
    unranked: t("Ohne Wertung"),
    ranked: t("Mit Wertung"),
    pyramid: t("1–10 Spieler"),
  };
  const cta = {
    training: guest ? t("Zum Gasttraining") : t("Training einrichten"),
    unranked: t("Zum Duell"),
    ranked: t("Zum Ranglistenduell"),
    pyramid: t("Zur Pyramide"),
  };
  const available = useAvailableModes();
  return (
    <div className="core-modes mode-gallery" data-count={available.length}>
      {available.map(([id, title, description]) => (
        <Link
          key={id}
          data-choice={id}
          data-sound="select"
          className="play-choice"
          to={"/play?modus=" + id}
          aria-current={selected === id ? "true" : undefined}
        >
          <span className="choice-art" aria-hidden="true" />
          <div className="choice-copy">
            <h2>{t(title)}</h2>
            {!selected && <div className="mode-kicker">{tag[id]}</div>}
            <p>{selected ? rail[id] : t(description)}</p>
            {!selected && <ModeBest id={id} value={stats.value} />}
          </div>
          {selected ? (
            selected === id ? (
              <Check size={19} aria-hidden />
            ) : (
              <ChevronRight size={19} aria-hidden />
            )
          ) : (
            <span
              className={
                "choice-start ds-button ds-button--" +
                (guest && id === "training" ? "primary" : "outline")
              }
            >
              {guest && id !== "training" && (
                <LockKeyhole size={19} aria-hidden />
              )}
              {guest && id !== "training" ? t("Anmelden") : cta[id]}
              {(!guest || id === "training") && (
                <ArrowRight size={18} aria-hidden />
              )}
            </span>
          )}
        </Link>
      ))}
    </div>
  );
}

export function ModeTip() {
  const { t } = useI18n();
  const { state } = useAuth();
  const { training } = useCoreFeatures();
  return (
    <p className="play-tip">
      <Lightbulb size={22} aria-hidden="true" />
      <span>
        {state.status === "guest" && training
          ? t(
              "Als Gast kannst du direkt trainieren. Für Online-Duelle brauchst du ein Konto.",
            )
          : t("Im Duell zählt neben Tempo auch Genauigkeit.")}
      </span>
    </p>
  );
}
