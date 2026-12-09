import { useI18n } from "../i18n/LanguageProvider";
import type { ReactNode } from "react";
import type { OwnProfile } from "@mindclash/shared";
import {
  KnowledgePassport,
  PlayerIdentityCard,
  ProfileBanner,
} from "../profiles/ProfileArt";
import {
  Activity,
  CalendarDays,
  Crosshair,
  History,
  Shield,
  Target,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import { Link } from "react-router-dom";
import { DifficultyBadge, RankBadge, XPProgress } from "../components/gaming";
import {
  Avatar,
  Button,
  Card,
  ProgressBar,
  StatusBadge,
} from "../components/ui";
import { FeatureBadge } from "./ModeCards";
import type { DashboardData, DashboardVisitor, WidgetData } from "./contracts";

function Time({ value }: { value: string }) {
  const { locale } = useI18n();
  const date = new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
  });
  return <time dateTime={value}>{date.format(new Date(value))}</time>;
}

function WidgetHeading({
  icon: Icon,
  children,
}: {
  icon: LucideIcon;
  children: ReactNode;
}) {
  return (
    <h2 className="widget-title">
      <Icon size={18} aria-hidden="true" />
      {children}
    </h2>
  );
}

function Widget<T extends { id: string }>({
  title,
  icon,
  data,
  unavailable,
  empty,
  render,
}: {
  title: string;
  icon: LucideIcon;
  data: WidgetData<T>;
  unavailable: string;
  empty: string;
  render: (item: T) => ReactNode;
}) {
  const { t } = useI18n();
  return (
    <Card className="dash-widget">
      <WidgetHeading icon={icon}>{title}</WidgetHeading>
      {data.state === "unavailable" && <p>{unavailable}</p>}
      {data.state === "loading" && <p role="status">{t("Wird geladen …")}</p>}
      {data.state === "error" && (
        <div role="alert">
          <p>
            {title} {t("konnten nicht geladen werden.")}
          </p>
          {data.retry && (
            <Button variant="outline" onClick={data.retry}>
              {t("Erneut laden")}
            </Button>
          )}
        </div>
      )}
      {data.state === "ready" &&
        (data.items.length ? (
          <ul className="widget-feed">
            {data.items.map((item) => (
              <li key={item.id}>{render(item)}</li>
            ))}
          </ul>
        ) : (
          <p>{empty}</p>
        ))}
    </Card>
  );
}

export function PlayerProgress({
  visitor,
  profile,
}: {
  visitor: DashboardVisitor;
  profile?: OwnProfile;
}) {
  const { t } = useI18n();
  return (
    <Card className="dash-profile">
      <WidgetHeading icon={Shield}>{t("Spielerfortschritt")}</WidgetHeading>
      {visitor.kind === "guest" ? (
        <div className="dash-profile-guest">
          <span className="dash-emblem">
            <Shield size={28} aria-hidden="true" />
          </span>
          <div>
            <strong>{t("Gastprofil")}</strong>
            <p>
              {t(
                "Dein Spielfortschritt erscheint hier, sobald Matches verfügbar sind.",
              )}
            </p>
            <div className="ds-actions">
              <Link to="/login">{t("Anmelden")}</Link>
              <Link to="/register">{t("Registrieren")}</Link>
            </div>
          </div>
        </div>
      ) : profile ? (
        <>
          <ProfileBanner banner={profile.banner} />
          <PlayerIdentityCard player={profile} linked />
          {profile.settings.showInterestsOnDashboard &&
            profile.interestTopics.length > 0 && (
              <KnowledgePassport topics={profile.interestTopics} />
            )}
          <Link to="/universe#themenauswahl">
            {t("Themenauswahl ·")} {profile.knowledge.loadout.length}
          </Link>
        </>
      ) : visitor.kind === "account" ? (
        <div className="dash-person">
          <Avatar name={visitor.displayName} />
          <div>
            <strong>{visitor.displayName}</strong>
            <p>{t("Dein Konto ist bestätigt.")}</p>
            <Link to="/settings?bereich=Konto">{t("Kontoeinstellungen")}</Link>
          </div>
        </div>
      ) : (
        <>
          <div className="dash-person">
            <Avatar name={visitor.player.name} src={visitor.player.avatar} />
            <div>
              <strong>{visitor.player.name}</strong>
              <p>
                {t("Level")} {visitor.player.level}
              </p>
            </div>
          </div>
          <XPProgress value={visitor.player.xpPercent} />
          <RankBadge rank={visitor.player.rank} />
          <dl className="dash-player-facts">
            <div>
              <dt>{t("Rangpunkte")}</dt>
              <dd>{visitor.player.rankPoints}</dd>
            </div>
            <div>
              <dt>{t("Siege")}</dt>
              <dd>{visitor.player.wins}</dd>
            </div>
            <div>
              <dt>{t("Siegesserie")}</dt>
              <dd>{visitor.player.streak}</dd>
            </div>
          </dl>
          {visitor.player.mastery.map(({ name, percent }) => (
            <ProgressBar key={name} label={name} value={percent} />
          ))}
        </>
      )}
    </Card>
  );
}

export function DailyChallenges({
  data,
}: {
  data: DashboardData["challenges"];
}) {
  const { t } = useI18n();
  return (
    <Widget
      title={t("Tägliche Herausforderungen")}
      icon={Target}
      data={data}
      unavailable={t("Tägliche Missionen sind geplant.")}
      empty={t("Heute sind keine Herausforderungen verfügbar.")}
      render={(item) => (
        <>
          <strong>{item.title}</strong>
          <p>{item.description}</p>
          <p>
            {item.category} · <DifficultyBadge level={item.difficulty} />
          </p>
          {item.target > 0 && (
            <ProgressBar
              label={t("Ziel: {current} von {target}", {
                current: item.progress,
                target: item.target,
              })}
              value={(100 * item.progress) / item.target}
            />
          )}
          <p>
            {item.reward} {t("· Bis")} <Time value={item.endsAt} />
          </p>
          {item.completed ? (
            <StatusBadge tone="success">{t("Abgeschlossen")}</StatusBadge>
          ) : (
            <FeatureBadge status={item.availability} />
          )}
        </>
      )}
    />
  );
}

export function MatchHistoryPreview({
  data,
}: {
  data: DashboardData["matches"];
}) {
  const { t } = useI18n();
  return (
    <Widget
      title={t("Letzte Matches")}
      icon={History}
      data={data}
      unavailable={t("Matchhistorie folgt mit gespeicherten Spielergebnissen.")}
      empty={t("Deine Wissensgeschichte beginnt mit deinem ersten Match.")}
      render={(item) => (
        <>
          <strong>
            {item.mode} · {item.opponent}
          </strong>
          <p>
            <Time value={item.playedAt} /> ·{" "}
            {Math.floor(item.durationSeconds / 60)} {t("min")}{" "}
            {item.durationSeconds % 60} {t("s")}
          </p>
          <p>
            {item.result} · {item.score.join(" : ")} ·{" "}
            {item.rankDelta > 0 ? "+" : ""}
            {item.rankDelta} {t("RP")}
          </p>
          {item.reportPath && (
            <Link to={item.reportPath}>{t("Matchbericht")}</Link>
          )}
        </>
      )}
    />
  );
}

export function SocialPreview({ data }: { data: DashboardData["friends"] }) {
  const { t } = useI18n();
  return (
    <Widget
      title={t("Freunde")}
      icon={UsersRound}
      data={data}
      unavailable={t(
        "Freundeslisten, Einladungen und gemeinsame Spiele sind geplant.",
      )}
      empty={t("Deine Freundesliste ist leer.")}
      render={(item) => (
        <>
          <div className="dash-person">
            <Avatar name={item.name} src={item.avatar} />
            <strong>{item.name}</strong>
          </div>
          <StatusBadge
            tone={item.presence === "online" ? "success" : "neutral"}
          >
            {item.presence === "online" ? t("Online") : t("Offline")}
          </StatusBadge>
          {item.activity && <p>{item.activity}</p>}
          {item.pending && <p>{item.pending}</p>}
          {item.lobbyPath && (
            <Link to={item.lobbyPath}>{t("Lobby ansehen")}</Link>
          )}
        </>
      )}
    />
  );
}

export function KnowledgeDnaPreview({
  data,
}: {
  data: DashboardData["knowledge"];
}) {
  const { t, locale } = useI18n();
  const ranked =
    data.state === "ready"
      ? {
          state: "ready" as const,
          items: data.items
            .map((item) => ({ ...item, id: item.category }))
            .sort((a, b) => b.accuracy - a.accuracy),
        }
      : data;
  return (
    <Widget
      title={t("Wissens-DNA")}
      icon={Activity}
      data={ranked}
      unavailable={t(
        "Dein Wissensprofil entsteht später aus deinen Spielergebnissen.",
      )}
      empty={t("Es liegen noch keine Kategorieergebnisse vor.")}
      render={(item) => (
        <>
          <ProgressBar label={item.category} value={item.accuracy} />
          <p>
            Ø {(item.averageAnswerMs / 1000).toLocaleString(locale)} {t("s ·")}{" "}
            {item.change > 0 ? "+" : ""}
            {item.change} {t("Prozentpunkte")}
          </p>
          {item.specialization && <p>{item.specialization}</p>}
        </>
      )}
    />
  );
}

export function EventPreview({ data }: { data: DashboardData["events"] }) {
  const { t } = useI18n();
  return (
    <Widget
      title={t("Events")}
      icon={CalendarDays}
      data={data}
      unavailable={t(
        "Themenwochen und zeitlich begrenzte Events sind geplant.",
      )}
      empty={t("Aktuell sind keine Events angekündigt.")}
      render={(item) => (
        <>
          <strong>{item.title}</strong>
          <p>
            {item.world} · {item.description}
          </p>
          <p>
            <Time value={item.startsAt} /> {t("bis")}{" "}
            <Time value={item.endsAt} />
          </p>
          <p>
            {item.status} · {item.reward}
          </p>
          <FeatureBadge status={item.availability} />
        </>
      )}
    />
  );
}

export function TrainingPreview({ data }: { data: DashboardData["training"] }) {
  const { t } = useI18n();
  return (
    <Widget
      title={t("Trainingsempfehlungen")}
      icon={Crosshair}
      data={data}
      unavailable={t(
        "Persönliche Empfehlungen folgen mit dem Trainingszentrum.",
      )}
      empty={t("Aktuell gibt es keine Trainingsempfehlungen.")}
      render={(item) => (
        <>
          <strong>{item.name}</strong>
          <p>{item.description}</p>
          {item.path && <Link to={item.path}>{t("Training ansehen")}</Link>}
        </>
      )}
    />
  );
}
