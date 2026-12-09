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

const date = new Intl.DateTimeFormat("de-CH", {
  dateStyle: "medium",
  timeStyle: "short",
});
function Time({ value }: { value: string }) {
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
  return (
    <Card className="dash-widget">
      <WidgetHeading icon={icon}>{title}</WidgetHeading>
      {data.state === "unavailable" && <p>{unavailable}</p>}
      {data.state === "loading" && <p role="status">Wird geladen …</p>}
      {data.state === "error" && (
        <div role="alert">
          <p>{title} konnten nicht geladen werden.</p>
          {data.retry && (
            <Button variant="outline" onClick={data.retry}>
              Erneut laden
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
  return (
    <Card className="dash-profile">
      <WidgetHeading icon={Shield}>Spielerfortschritt</WidgetHeading>
      {visitor.kind === "guest" ? (
        <div className="dash-profile-guest">
          <span className="dash-emblem">
            <Shield size={28} aria-hidden="true" />
          </span>
          <div>
            <strong>Gastprofil</strong>
            <p>
              Dein Spielfortschritt erscheint hier, sobald Matches verfügbar
              sind.
            </p>
            <div className="ds-actions">
              <Link to="/login">Anmelden</Link>
              <Link to="/register">Registrieren</Link>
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
            Themenauswahl · {profile.knowledge.loadout.length}
          </Link>
        </>
      ) : visitor.kind === "account" ? (
        <div className="dash-person">
          <Avatar name={visitor.displayName} />
          <div>
            <strong>{visitor.displayName}</strong>
            <p>Dein Konto ist bestätigt.</p>
            <Link to="/settings?bereich=Konto">Kontoeinstellungen</Link>
          </div>
        </div>
      ) : (
        <>
          <div className="dash-person">
            <Avatar name={visitor.player.name} src={visitor.player.avatar} />
            <div>
              <strong>{visitor.player.name}</strong>
              <p>Level {visitor.player.level}</p>
            </div>
          </div>
          <XPProgress value={visitor.player.xpPercent} />
          <RankBadge rank={visitor.player.rank} />
          <dl className="dash-player-facts">
            <div>
              <dt>Rangpunkte</dt>
              <dd>{visitor.player.rankPoints}</dd>
            </div>
            <div>
              <dt>Siege</dt>
              <dd>{visitor.player.wins}</dd>
            </div>
            <div>
              <dt>Siegesserie</dt>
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
  return (
    <Widget
      title="Tägliche Herausforderungen"
      icon={Target}
      data={data}
      unavailable="Tägliche Missionen sind geplant."
      empty="Heute sind keine Herausforderungen verfügbar."
      render={(item) => (
        <>
          <strong>{item.title}</strong>
          <p>{item.description}</p>
          <p>
            {item.category} · <DifficultyBadge level={item.difficulty} />
          </p>
          {item.target > 0 && (
            <ProgressBar
              label={`Ziel: ${item.progress} von ${item.target}`}
              value={(100 * item.progress) / item.target}
            />
          )}
          <p>
            {item.reward} · Bis <Time value={item.endsAt} />
          </p>
          {item.completed ? (
            <StatusBadge tone="success">Abgeschlossen</StatusBadge>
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
  return (
    <Widget
      title="Letzte Matches"
      icon={History}
      data={data}
      unavailable="Matchhistorie folgt mit gespeicherten Spielergebnissen."
      empty="Deine Wissensgeschichte beginnt mit deinem ersten Match."
      render={(item) => (
        <>
          <strong>
            {item.mode} · {item.opponent}
          </strong>
          <p>
            <Time value={item.playedAt} /> ·{" "}
            {Math.floor(item.durationSeconds / 60)} min{" "}
            {item.durationSeconds % 60} s
          </p>
          <p>
            {item.result} · {item.score.join(" : ")} ·{" "}
            {item.rankDelta > 0 ? "+" : ""}
            {item.rankDelta} RP
          </p>
          {item.reportPath && <Link to={item.reportPath}>Matchbericht</Link>}
        </>
      )}
    />
  );
}

export function SocialPreview({ data }: { data: DashboardData["friends"] }) {
  return (
    <Widget
      title="Freunde"
      icon={UsersRound}
      data={data}
      unavailable="Freundeslisten, Einladungen und gemeinsame Spiele sind geplant."
      empty="Deine Freundesliste ist leer."
      render={(item) => (
        <>
          <div className="dash-person">
            <Avatar name={item.name} src={item.avatar} />
            <strong>{item.name}</strong>
          </div>
          <StatusBadge
            tone={item.presence === "online" ? "success" : "neutral"}
          >
            {item.presence === "online" ? "Online" : "Offline"}
          </StatusBadge>
          {item.activity && <p>{item.activity}</p>}
          {item.pending && <p>{item.pending}</p>}
          {item.lobbyPath && <Link to={item.lobbyPath}>Lobby ansehen</Link>}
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
      title="Wissens-DNA"
      icon={Activity}
      data={ranked}
      unavailable="Dein Wissensprofil entsteht später aus deinen Spielergebnissen."
      empty="Es liegen noch keine Kategorieergebnisse vor."
      render={(item) => (
        <>
          <ProgressBar label={item.category} value={item.accuracy} />
          <p>
            Ø {(item.averageAnswerMs / 1000).toLocaleString("de-CH")} s ·{" "}
            {item.change > 0 ? "+" : ""}
            {item.change} Prozentpunkte
          </p>
          {item.specialization && <p>{item.specialization}</p>}
        </>
      )}
    />
  );
}

export function EventPreview({ data }: { data: DashboardData["events"] }) {
  return (
    <Widget
      title="Events"
      icon={CalendarDays}
      data={data}
      unavailable="Themenwochen und zeitlich begrenzte Events sind geplant."
      empty="Aktuell sind keine Events angekündigt."
      render={(item) => (
        <>
          <strong>{item.title}</strong>
          <p>
            {item.world} · {item.description}
          </p>
          <p>
            <Time value={item.startsAt} /> bis <Time value={item.endsAt} />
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
  return (
    <Widget
      title="Trainingsempfehlungen"
      icon={Crosshair}
      data={data}
      unavailable="Persönliche Empfehlungen folgen mit dem Trainingszentrum."
      empty="Aktuell gibt es keine Trainingsempfehlungen."
      render={(item) => (
        <>
          <strong>{item.name}</strong>
          <p>{item.description}</p>
          {item.path && <Link to={item.path}>Training ansehen</Link>}
        </>
      )}
    />
  );
}
