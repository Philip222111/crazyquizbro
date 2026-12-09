import { ArrowDownRight, ArrowUpRight, Clock3, UsersRound } from "lucide-react";
import { Link } from "react-router-dom";
import { modes, type GameMode } from "../app/catalog";
import { availabilityLabels, type Availability } from "../app/availability";
import { StatusBadge } from "../components/ui";
import "./modes.css";

export function FeatureBadge({ status }: { status: Availability }) {
  const { label, tone } = availabilityLabels[status];
  return <StatusBadge tone={tone}>{label}</StatusBadge>;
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
      className={featured ? "mode-card mode-card--art" : "mode-card"}
      data-mode={slug}
      to={"/play/" + slug}
    >
      <span className="mode-icon">
        <Icon size={21} aria-hidden="true" />
      </span>
      {featured && (
        <span className="mode-art" aria-hidden="true">
          <Icon strokeWidth={0.85} />
          {slug === "duel" && <Icon strokeWidth={0.85} />}
        </span>
      )}
      <div className="mode-copy">
        {recent && <span className="mode-recent">Zuletzt gespielt</span>}
        {slug === "bots" ? (
          <span className="mode-format">
            Fragenbestand im Trainingszentrum prüfen
          </span>
        ) : (
          <FeatureBadge status={availability} />
        )}
        <h3>{title}</h3>
        {featured && <p>{description}</p>}
        <span className="mode-format">
          <UsersRound size={14} aria-hidden="true" />
          {format}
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
  "duel",
  "casual",
  "private",
  "bots",
  "speedrun",
];

export function QuickPlaySection({ recentMode }: { recentMode?: string }) {
  const shortcuts = modes.filter(
    ({ slug: id }) => id === recentMode && !quickModes.includes(id),
  );
  return (
    <section className="dash-section" aria-labelledby="quick-title">
      <div className="dash-section-head">
        <h2 id="quick-title">Schnellstart</h2>
        <a href="#spielmodi">
          Alle Modi <ArrowDownRight size={16} aria-hidden="true" />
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
  const featured = new Set(["duel", "conquest", "royale"]);
  const ordered = standalone
    ? modes
    : [
        ...modes.filter(({ slug }) => featured.has(slug)),
        ...modes.filter(({ slug }) => !featured.has(slug)),
      ];
  return (
    <section
      className="dash-section"
      id="spielmodi"
      aria-labelledby="mode-title"
      tabIndex={-1}
    >
      <div className="dash-section-head">
        <h2 id="mode-title">Spielmodi</h2>
      </div>
      <p className="dash-intro">
        Vom Duell bis zur Eroberung. Entdecke, wie die geplanten Modi
        funktionieren.
      </p>
      <div className="dash-modes">
        {ordered.map((mode) => (
          <QuickPlayCard key={mode.slug} mode={mode} featured />
        ))}
      </div>
    </section>
  );
}
