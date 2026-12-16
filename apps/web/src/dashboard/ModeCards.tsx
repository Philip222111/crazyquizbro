import { useI18n } from "../i18n/LanguageProvider";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { modes, type GameMode } from "../app/catalog";
import { availabilityLabels, type Availability } from "../app/availability";
import { StatusBadge } from "../components/ui";
import "./modes.css";

export function FeatureBadge({ status }: { status: Availability }) {
  const { label: localized } = useI18n();
  const { label, tone } = availabilityLabels[status];
  return <StatusBadge tone={tone}>{localized(label)}</StatusBadge>;
}

function ModeRow({ mode }: { mode: GameMode }) {
  const { t, label } = useI18n();
  return (
    <Link className="mode-card" data-mode={mode.slug} to={"/play/" + mode.slug}>
      <div className="mode-copy">
        {mode.slug === "bots" ? (
          <small>{t("Fragenbestand im Trainingszentrum prüfen")}</small>
        ) : (
          <FeatureBadge status={mode.availability} />
        )}
        <h3>{label(mode.title)}</h3>
        <p>{label(mode.description)}</p>
      </div>
      <span className="mode-format">{label(mode.format)}</span>
      <ArrowUpRight size={18} aria-hidden="true" />
    </Link>
  );
}

export function GameModeShowcase() {
  const { t } = useI18n();
  return (
    <section className="dash-modes" aria-label={t("Spielmodi")}>
      {modes
        .filter((mode) => mode.slug === "bots")
        .map((mode) => (
          <ModeRow key={mode.slug} mode={mode} />
        ))}
      <h2>{t("In Planung")}</h2>
      {modes
        .filter((mode) => mode.slug !== "bots")
        .map((mode) => (
          <ModeRow key={mode.slug} mode={mode} />
        ))}
    </section>
  );
}
