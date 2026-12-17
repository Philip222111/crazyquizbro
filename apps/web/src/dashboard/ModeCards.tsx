import { useI18n } from "../i18n/LanguageProvider";
import {
  ArrowDownRight,
  ArrowUpRight,
  Clock3,
  Play,
  UsersRound,
} from "lucide-react";
import { Link } from "react-router-dom";
import { modes, type GameMode } from "./previewCatalog";
import { availabilityLabels, type Availability } from "../app/availability";
import { StatusBadge } from "../components/ui";
import "./modes.css";

export function FeatureBadge({ status }: { status: Availability }) {
  const { label: localized } = useI18n();
  const { label, tone } = availabilityLabels[status];
  return <StatusBadge tone={tone}>{localized(label)}</StatusBadge>;
}

export function QuickPlayCard({
  mode,
  featured = false,
  recent = false,
}: {
  mode: GameMode;
  featured?: boolean;
  recent?: boolean;
}) {
  const { t, label } = useI18n();
  const {
    slug,
    title,
    description,
    format,
    icon: Icon,
    availability,
    duration,
  } = mode;
  return (
    <Link
      className={featured ? "mode-card mode-card--detail" : "mode-card"}
      data-mode={slug}
      to={"/play/" + slug}
    >
      <span className="mode-art" aria-hidden="true">
        <span className="mode-icon">
          <Icon size={34} />
        </span>
      </span>
      <div className="mode-copy">
        {recent && <span className="mode-recent">{t("Zuletzt gespielt")}</span>}
        {slug === "bots" ? (
          <span className="mode-format">
            {t("Fragenbestand im Trainingszentrum prüfen")}
          </span>
        ) : (
          <FeatureBadge status={availability} />
        )}
        <h3>{label(title)}</h3>
        {featured && <p>{label(description)}</p>}
        <span className="mode-format">
          <UsersRound size={14} aria-hidden="true" />
          {label(format)}
        </span>
        {duration && (
          <span className="mode-format">
            <Clock3 size={14} aria-hidden="true" />
            {duration}
          </span>
        )}
      </div>
      <ArrowUpRight className="mode-arrow" size={17} aria-hidden="true" />
    </Link>
  );
}

const quickModes: readonly string[] = [
  "bots",
  "duel",
  "casual",
  "private",
  "speedrun",
];

export function QuickPlaySection({ recentMode }: { recentMode?: string }) {
  const { t } = useI18n();
  const shortcuts = modes.filter(
    ({ slug: id }) => id === recentMode && !quickModes.includes(id),
  );
  return (
    <section className="dash-section" aria-labelledby="quick-title">
      <div className="dash-section-head">
        <h2 id="quick-title">{t("Schnellstart")}</h2>
        <a href="#spielmodi">
          {t("Alle Modi")} <ArrowDownRight size={16} aria-hidden="true" />
        </a>
      </div>
      <div className="quick-modes">
        {quickModes.map((slug) => {
          const mode = modes.find(({ slug: id }) => id === slug);
          return (
            mode && (
              <QuickPlayCard
                key={slug}
                mode={mode}
                recent={slug === recentMode}
              />
            )
          );
        })}
        {shortcuts.map((mode) => (
          <QuickPlayCard key={mode.slug} mode={mode} recent />
        ))}
      </div>
    </section>
  );
}

export function GameModeShowcase({
  standalone = false,
}: {
  standalone?: boolean;
}) {
  const { t } = useI18n();
  const featured = new Set(["duel", "conquest", "royale"]);
  const ordered = standalone
    ? modes
    : [
        ...modes.filter(({ slug }) => featured.has(slug)),
        ...modes.filter(({ slug }) => !featured.has(slug)),
      ];
  return (
    <section
      className={standalone ? "dash-section modes-overview" : "dash-section"}
      id="spielmodi"
      aria-labelledby="mode-title"
      tabIndex={-1}
    >
      <div className="dash-section-head">
        <h2 id="mode-title">{t("Spielmodi")}</h2>
        {standalone && (
          <Link className="ds-button ds-button--primary" to="/training">
            <Play size={17} aria-hidden="true" /> {t("Training öffnen")}
          </Link>
        )}
      </div>
      <p className="dash-intro">
        {t(
          "Vom Duell bis zur Eroberung. Entdecke, wie die geplanten Modi funktionieren.",
        )}
      </p>
      <div className="dash-modes">
        {ordered.map((mode) => (
          <QuickPlayCard key={mode.slug} mode={mode} featured />
        ))}
      </div>
    </section>
  );
}
