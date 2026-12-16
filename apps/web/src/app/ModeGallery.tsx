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
import { useI18n } from "../i18n/LanguageProvider";
import { useCoreFeatures } from "./CoreFeatures";
import "./mode-gallery.css";

export const modes = [
  ["pyramid", "Pyramide", "Die Quizshow über 15 Stufen.", Pyramid],
  ["training", "Training", "Trainiere gegen bis zu drei Bots.", Bot],
  ["unranked", "Unranked", "Tritt im Team ohne Rangwertung an.", Swords],
  ["ranked", "Ranked", "Tritt im Team um deinen Rang an.", Trophy],
] as const;

type Mode = (typeof modes)[number][0];

function useAvailableModes() {
  const features = useCoreFeatures();
  return modes.filter(([id]) =>
    id === "training" ? features.training : features.online,
  );
}

export function ModeHeading({ configured }: { configured: boolean }) {
  const { t } = useI18n();
  const available = useAvailableModes();
  const { online, training } = useCoreFeatures();
  return (
    <header className="play-title">
      <h1>
        {configured && !online ? (
          t("Training")
        ) : configured ? (
          <Link to="/play">
            <ArrowLeft size={24} aria-hidden="true" />
            {t("Modus wechseln")}
          </Link>
        ) : (
          t("Wähle deinen Spielmodus")
        )}
      </h1>
      <details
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
        <div className="play-instructions">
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
  const { t } = useI18n();
  const available = useAvailableModes();
  return (
    <div className="core-modes mode-gallery" data-count={available.length}>
      {available.map(([id, title, description]) => (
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
          </div>
          {!selected && (
            <span className="choice-start" aria-hidden="true">
              {t("Spielen")} <ArrowRight size={23} strokeWidth={3} />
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
