import { useI18n } from "../i18n/LanguageProvider";
import {
  Award,
  CalendarDays,
  ChevronUp,
  Circle,
  Crosshair,
  Diamond,
  Shield,
  Swords,
  Timer,
  Trophy,
  Zap,
} from "lucide-react";
import type { ReactNode } from "react";
import { worldStyle, worldTheme } from "../design-system/themes";
import {
  Avatar,
  Button,
  Card,
  ProgressBar,
  StatusBadge,
  type Tone,
} from "./ui";

export const ranks = {
  Bronze: "#db9c70",
  Silber: "#c8d4e8",
  Gold: "#f5d06f",
  Platin: "#8aeade",
  Diamant: "#8dc8ff",
  Master: "#c2a4ff",
  Grandmaster: "#f2a8fd",
  Legend: "#ffc17e",
  "Mind God": "#b4fdff",
  Mindmaster: "#ffde83",
} as const;
export type Rank = keyof typeof ranks;
export function RankEmblem({ rank, size = 54 }: { rank: Rank; size?: number }) {
  const { label } = useI18n();
  const tier = Object.keys(ranks).indexOf(rank);
  return (
    <svg
      role="img"
      aria-label={label(rank)}
      width={size}
      height={size}
      viewBox="0 0 72 72"
      fill="none"
      style={{ color: ranks[rank] }}
      className={tier > 5 ? "ds-emblem ds-emblem--prestige" : "ds-emblem"}
    >
      {tier >= 6 && (
        <path
          stroke="currentColor"
          opacity=".55"
          d="M7 58 3 25l13 8M65 58l4-33-13 8M26 10l10-7 10 7M23 64l13 6 13-6"
        />
      )}
      {tier >= 3 && (
        <path
          fill="currentColor"
          fillOpacity=".15"
          stroke="currentColor"
          d="m4 32 14 5 1 14ZM68 32l-14 5-1 14Z"
        />
      )}
      <path
        d={
          tier < 3
            ? "M36 11 55 21v23L36 61 17 44V21Z"
            : "M36 8 57 20l4 21-9 12-16 12-16-12-9-12 4-21Z"
        }
        stroke="currentColor"
        strokeWidth="2"
        fill="currentColor"
        fillOpacity=".1"
      />
      {tier === 1 && (
        <path d="m29 44 7-7 7 7" stroke="currentColor" opacity=".56" />
      )}
      {tier >= 7 && (
        <path
          d="m17 18 7-7 12 6 12-6 7 7"
          stroke="currentColor"
          strokeWidth="2"
        />
      )}
      {tier >= 2 && (
        <path
          stroke="currentColor"
          opacity=".42"
          d="m36 16 15 9v17L36 55 21 42V25Z"
        />
      )}
      <path
        d={
          tier < 3
            ? "m26 39 10-10 10 10-3 3-7-7-7 7Z"
            : "m36 21 11 15-11 14-11-14Z"
        }
        fill="currentColor"
      />
      {tier >= 4 && <path fill="var(--background)" d="m36 28 6 8-6 8-6-8Z" />}
      {tier >= 5 && (
        <path
          fill="currentColor"
          d="M15 13h4v4h-4zm38 0h4v4h-4zM34 56h4v4h-4z"
        />
      )}
      {rank === "Mindmaster" && (
        <path
          d="M22 18 19 6l10 6L36 2l7 10 10-6-3 12-14 5Z M9 48l8 12 10 5M63 48l-8 12-10 5"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
          fill="currentColor"
          fillOpacity=".28"
        />
      )}
      {tier === 8 && (
        <path
          stroke="currentColor"
          strokeWidth="2"
          d="M36 0v12M36 61v11M0 36h12m48 0h12"
        />
      )}
    </svg>
  );
}
export function RankBadge({ rank }: { rank: Rank }) {
  const { label } = useI18n();
  return (
    <span className="ds-badge">
      <RankEmblem rank={rank} size={21} />
      <span>{label(rank)}</span>
    </span>
  );
}

type PlayerProps = { name: string; rank: Rank; avatar?: string; meta?: string };
export function PlayerCard({
  name,
  rank,
  avatar,
  meta,
  opponent = false,
}: PlayerProps & { opponent?: boolean }) {
  const { t } = useI18n();
  return (
    <Card className={`ds-player ${opponent ? "ds-player--opponent" : ""}`}>
      <Avatar name={name} src={avatar} />
      <div>
        <small>{opponent ? t("Gegner") : t("Spieler")}</small>
        <h3>{name}</h3>
        {meta && <p className="ds-muted">{meta}</p>}
      </div>
      <RankBadge rank={rank} />
    </Card>
  );
}
export function OpponentCard(props: PlayerProps) {
  return <PlayerCard {...props} opponent />;
}
export function VersusIndicator() {
  const { t } = useI18n();
  return (
    <span className="ds-versus">
      <Swords size={16} aria-hidden="true" /> {t("VS")}
    </span>
  );
}
export function ScoreDisplay({
  score,
  label,
}: {
  score: number;
  label: string;
}) {
  const { locale } = useI18n();
  return (
    <div className="ds-score">
      <span>{label}</span>
      <strong>{new Intl.NumberFormat(locale).format(score)}</strong>
    </div>
  );
}
export function TimerDisplay({
  seconds,
  label = "Verbleibende Zeit",
}: {
  seconds: number;
  label?: string;
}) {
  const safe = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
  const formatted = `${String(Math.floor(safe / 60)).padStart(2, "0")}:${String(safe % 60).padStart(2, "0")}`;
  return (
    <div className="ds-timer" role="timer" aria-label={label}>
      <Timer size={18} aria-hidden="true" />
      <span>{formatted}</span>
    </div>
  );
}
export function RoundIndicator({
  current,
  total,
}: {
  current: number;
  total: number;
}) {
  const { t } = useI18n();
  return (
    <span className="ds-badge">
      <Crosshair size={14} aria-hidden="true" /> {t("Runde")} {current} /{" "}
      {total}
    </span>
  );
}
export function CategoryCard({
  heading: Heading = "h3",
  slug,
  title,
  description,
}: {
  heading?: "h2" | "h3";
  slug: string;
  title: string;
  description?: string;
}) {
  const { icon: Icon } = worldTheme(slug);
  return (
    <Card className="ds-world" style={worldStyle(slug)}>
      <span className="ds-world-icon">
        <Icon size={22} aria-hidden="true" />
      </span>
      <div>
        <Heading>{title}</Heading>
        {description && <p>{description}</p>}
      </div>
    </Card>
  );
}
const difficulties = {
  EASY: { label: "Einfach", icon: Circle, tone: "success" },
  MEDIUM: { label: "Mittel", icon: ChevronUp, tone: "info" },
  HARD: { label: "Schwer", icon: Diamond, tone: "warning" },
  EXPERT: { label: "Experte", icon: Zap, tone: "danger" },
} as const;
export function DifficultyBadge({
  level,
}: {
  level: keyof typeof difficulties;
}) {
  const { label: localized } = useI18n();
  const { label, icon: Icon, tone } = difficulties[level];
  return (
    <span className={`ds-badge ds-tone--${tone}`}>
      <Icon size={14} aria-hidden="true" />
      {localized(label)}
    </span>
  );
}
export function AnswerOption({
  group,
  keyLabel,
  children,
  selected,
  select,
  disabled,
}: {
  group: string;
  keyLabel: string;
  children: ReactNode;
  selected: boolean;
  select: () => void;
  disabled?: boolean;
}) {
  return (
    <label className="ds-answer">
      <input
        type="radio"
        name={group}
        checked={selected}
        onChange={select}
        disabled={disabled}
      />
      <kbd>{keyLabel}</kbd>
      <span>{children}</span>
    </label>
  );
}
export function PowerUpCard({
  name,
  description,
  icon = <Zap size={21} aria-hidden="true" />,
}: {
  name: string;
  description: string;
  icon?: ReactNode;
}) {
  return (
    <Card className="ds-power">
      <span>{icon}</span>
      <h3>{name}</h3>
      <p className="ds-muted">{description}</p>
    </Card>
  );
}
export function LoadoutSlot({
  label,
  occupied = false,
  choose,
}: {
  label: string;
  occupied?: boolean;
  choose: () => void;
}) {
  return (
    <Button
      variant="outline"
      className="ds-loadout"
      aria-pressed={occupied}
      onClick={choose}
    >
      <Shield size={16} aria-hidden="true" />
      {label}
    </Button>
  );
}
export function XPProgress({ value }: { value: number }) {
  const { t } = useI18n();
  return <ProgressBar label={t("Erfahrung")} value={value} />;
}
export function MasteryProgress({ value }: { value: number }) {
  const { t } = useI18n();
  return <ProgressBar label={t("Meisterschaft")} value={value} />;
}
export function MatchStatusIndicator({
  status,
}: {
  status: "waiting" | "live" | "finished";
}) {
  const { label: localized } = useI18n();
  const label = { waiting: "Wartet", live: "Live", finished: "Beendet" }[
    status
  ];
  return (
    <StatusBadge tone={status === "live" ? "success" : "info"}>
      {localized(label)}
    </StatusBadge>
  );
}
export function ConnectionIndicator({
  status,
}: {
  status: "online" | "reconnecting" | "offline";
}) {
  const { label: localized } = useI18n();
  const states = {
    online: ["success", "Verbunden"],
    reconnecting: ["warning", "Verbindet erneut"],
    offline: ["danger", "Offline"],
  } as const;
  const [tone, label] = states[status];
  return <StatusBadge tone={tone}>{localized(label)}</StatusBadge>;
}
function ResultBanner({
  title,
  tone,
  children,
}: {
  title: string;
  tone: Tone;
  children: ReactNode;
}) {
  return (
    <div className={`ds-result ds-tone--${tone}`}>
      <Trophy size={22} aria-hidden="true" />
      <div>
        <h3>{title}</h3>
        <p>{children}</p>
      </div>
    </div>
  );
}
export function VictoryBanner({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  return (
    <ResultBanner title={t("Sieg")} tone="success">
      {children}
    </ResultBanner>
  );
}
export function DefeatBanner({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  return (
    <ResultBanner title={t("Niederlage")} tone="danger">
      {children}
    </ResultBanner>
  );
}
export function DrawBanner({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  return (
    <ResultBanner title={t("Unentschieden")} tone="neutral">
      {children}
    </ResultBanner>
  );
}
export function LeaderboardRow({
  position,
  name,
  rank,
  score,
}: {
  position: number;
  name: string;
  rank: Rank;
  score: number;
}) {
  const { t } = useI18n();
  return (
    <tr>
      <td>{position}</td>
      <th scope="row">{name}</th>
      <td>
        <RankBadge rank={rank} />
      </td>
      <td>
        <ScoreDisplay label={t("Punkte")} score={score} />
      </td>
    </tr>
  );
}
export function AchievementCard({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <Card className="ds-item-card">
      <Award aria-hidden="true" />
      <div>
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
    </Card>
  );
}
export function EventCard({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <Card className="ds-item-card">
      <CalendarDays aria-hidden="true" />
      <div>
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
    </Card>
  );
}
export function GamingBackground({
  variant = "arena",
  slug,
  children,
}: {
  variant?: "plain" | "grid" | "arena" | "world";
  slug?: string;
  children: ReactNode;
}) {
  const properties = slug ? worldStyle(slug) : undefined;
  return (
    <div
      className={`ds-background ds-background--${variant}`}
      style={properties}
    >
      {children}
    </div>
  );
}
