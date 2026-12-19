import { ModeBest } from "../training/Progress";
import { useLearning } from "../training/useLearning";
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  Lightbulb,
  Play,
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
  ["pyramid", modeNames.pyramid, "1–10 Spieler · 15 Stufen", Pyramid, "Konto"],
  ["training", modeNames.training, "Solo oder 1–3 Bots", Bot, "Gast"],
  [
    "unranked",
    modeNames.unranked,
    "Freies Duell · 1v1 bis 4v4",
    Swords,
    "Konto",
  ],
  [
    "ranked",
    modeNames.ranked,
    "Mit Rangpunkten · 1v1 bis 4v4",
    Trophy,
    "Öffentliches Profil",
  ],
] as const;

function useAvailableModes() {
  const features = useCoreFeatures();
  return modes.filter(([id]) =>
    id === "training" ? features.training : features.online,
  );
}

export function ModeHeading({ selected }: { selected?: Mode }) {
  const guide = useRef<HTMLDetailsElement>(null);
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
  const { t } = useI18n();
  const available = useAvailableModes();
  const { online, training } = useCoreFeatures();
  return (
    <header className="play-title">
      {selected && online && (
        <Link to="/play">
          <ArrowLeft size={18} aria-hidden="true" />
          {t("Modus wechseln")}
        </Link>
      )}
      <h1>{t(selected ? modeNames[selected] : "Wähle deinen Spielmodus")}</h1>
      <details
        ref={guide}
        className="play-guide"
        onKeyDown={(event) => {
          if (event.key === "Escape" && event.currentTarget.open) {
            event.currentTarget.open = false;
            event.currentTarget.querySelector("summary")?.focus();
          }
        }}
      >
        <summary className="ds-button ds-button--outline">
          <Play aria-hidden="true" size={15} fill="currentColor" />
          {t("So spielst du")}
        </summary>
        <div
          className="play-instructions"
          tabIndex={0}
          role="region"
          aria-label={t("So spielst du")}
        >
          {training && online && (
            <p>
              {t(
                "Wähle Training für eine Runde als Gast oder melde dich für ein Duell an.",
              )}
            </p>
          )}
          <ul>
            {available.map(([id, title, description, Icon]) => (
              <li key={id} data-choice={id}>
                <Icon aria-hidden="true" size={22} />
                <span>
                  <strong>{t(title)}</strong> · {t(description)}
                </span>
              </li>
            ))}
          </ul>
          <p>
            {t(
              "Im Duell zählt deine erste Antwort. Die Auflösung erscheint, sobald alle geantwortet haben oder die Zeit abläuft.",
            )}
          </p>
        </div>
      </details>
    </header>
  );
}

export function ModeGallery({ selected }: { selected?: Mode }) {
  const stats = useLearning(!selected);
  const { t } = useI18n();
  const available = useAvailableModes();
  return (
    <div className="core-modes mode-gallery" data-count={available.length}>
      {available.map(([id, title, description, , requirement]) => (
        <Link
          key={id}
          data-choice={id}
          className="play-choice"
          to={"/play?modus=" + id}
          aria-current={selected === id ? "true" : undefined}
        >
          <span className="choice-art" aria-hidden="true" />
          <div className="choice-copy">
            <h2>{t(title)}</h2>
            <p>{t(description)}</p>
            {!selected && <ModeBest id={id} value={stats.value} />}
            {!selected && id !== "ranked" && (
              <p className="choice-effect">{t("Ohne Rangpunkte")}</p>
            )}
          </div>
          {!selected && (
            <span className="choice-start">
              {t(requirement)} <ArrowRight size={18} aria-hidden />
            </span>
          )}
        </Link>
      ))}
    </div>
  );
}

export function ModeTip() {
  const { t } = useI18n();
  return (
    <p className="play-tip">
      <Lightbulb size={22} aria-hidden="true" />
      <span>
        <b>{t("Tipp")} · </b>
        {t("Im Duell zählt neben Tempo auch Genauigkeit.")}
      </span>
    </p>
  );
}
