import { MessageText, useI18n } from "../i18n/LanguageProvider";
import { Component, useState, type ReactNode } from "react";
import { ArrowUpRight, Newspaper, RadioTower } from "lucide-react";
import { Link, useLocation, useOutletContext } from "react-router-dom";
import type { OwnProfile } from "@mindclash/shared";
import { networkLabels, type ShellContext } from "../app/Shell";
import { Card, StatusBadge, Switch, type Tone } from "../components/ui";
import { ResponsiveStack } from "../components/layout";
import { DashboardHero } from "./DashboardHero";
import { QuickPlaySection, GameModeShowcase } from "./ModeCards";
import { KnowledgeDiscovery } from "./KnowledgeDiscovery";
import {
  DailyChallenges,
  EventPreview,
  KnowledgeDnaPreview,
  MatchHistoryPreview,
  PlayerProgress,
  SocialPreview,
  TrainingPreview,
} from "./PlayerWidgets";
import type { DashboardData } from "./contracts";
import { useAuth } from "../auth/AuthProvider";
import { usePlayer } from "../profiles/PlayerProvider";
import "../profiles/profiles.css";
import "./dashboard.css";

const unavailable = { state: "unavailable" } as const;
const guestData: DashboardData = {
  visitor: { kind: "guest" },
  challenges: unavailable,
  matches: unavailable,
  friends: unavailable,
  knowledge: unavailable,
  events: unavailable,
  training: unavailable,
};

const publicUpdates = [
  {
    title: "MINDCLASH lässt sich erkunden",
    description:
      "Die Navigation verbindet Spielmodi, Wissensuniversum und weitere Bereiche. Im Systemstatus siehst du, ob das Backend bereit ist.",
    path: "/system",
    action: "Systemstatus öffnen",
  },
];

function UpdateFeed() {
  const { t, label } = useI18n();
  return (
    <Card className="dash-widget">
      <h2 className="widget-title">
        <Newspaper size={18} aria-hidden="true" />
        {t("Spielupdates")}
      </h2>
      <ul className="widget-feed">
        {publicUpdates.map((update) => (
          <li key={update.title}>
            <strong>{label(update.title)}</strong>
            <p>{label(update.description)}</p>
            <Link to={update.path}>
              {label(update.action)}{" "}
              <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}

class WidgetBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <Card>
        <p role="alert">
          <MessageText id="Dieser Dashboard-Bereich konnte nicht angezeigt werden." />
        </p>
      </Card>
    ) : (
      this.props.children
    );
  }
}

const storageKey = "mindclash.dashboard.compact";
function readCompact() {
  try {
    return localStorage.getItem(storageKey) === "true";
  } catch {
    return false;
  }
}
const networkTone = {
  ready: "success",
  checking: "info",
  degraded: "warning",
  unreachable: "danger",
  offline: "warning",
} satisfies Record<ShellContext["network"], Tone>;

export function Dashboard({
  data,
  preview = false,
  accountId,
  profile,
}: {
  data: DashboardData;
  preview?: boolean;
  accountId?: string;
  profile?: OwnProfile;
}) {
  const { t, label } = useI18n();
  const { network } = useOutletContext<ShellContext>();
  const [compact, setCompact] = useState(readCompact);
  function toggleCompact() {
    setCompact(!compact);
    try {
      localStorage.setItem(storageKey, String(!compact));
    } catch {
      /* Preference remains available for the current view. */
    }
  }
  return (
    <article className="dashboard">
      <ResponsiveStack>
        {preview && (
          <p className="dash-preview-notice">
            <StatusBadge tone="warning">
              {t("Entwicklungsvorschau")}
            </StatusBadge>{" "}
            {t("Persönliche Beispieldaten")}
          </p>
        )}
        <DashboardHero visitor={data.visitor} />
        <QuickPlaySection
          recentMode={
            data.visitor.kind === "guest" || data.visitor.kind === "account"
              ? undefined
              : data.visitor.player.recentMode
          }
        />
        <div className="dash-columns">
          <WidgetBoundary>
            <KnowledgeDiscovery
              key={accountId ?? "guest"}
              accountId={accountId}
              favorites={
                profile?.knowledge.favorites.length
                  ? profile.knowledge.favorites
                  : undefined
              }
              offline={network === "offline"}
            />
          </WidgetBoundary>
          <div className="dash-rail">
            <WidgetBoundary>
              <PlayerProgress visitor={data.visitor} profile={profile} />
            </WidgetBoundary>
            <WidgetBoundary>
              <DailyChallenges data={data.challenges} />
            </WidgetBoundary>
          </div>
        </div>
        <GameModeShowcase />
        <section className="dash-section" aria-labelledby="extras-title">
          <div className="dash-section-head">
            <h2 id="extras-title">{t("Aktivitäten und Updates")}</h2>
            <Switch
              label={t("Kompakte Ansicht")}
              checked={compact}
              onChange={toggleCompact}
            />
          </div>
          <div className="dash-widgets">
            {!compact && (
              <>
                <WidgetBoundary>
                  <KnowledgeDnaPreview data={data.knowledge} />
                </WidgetBoundary>
                <WidgetBoundary>
                  <MatchHistoryPreview data={data.matches} />
                </WidgetBoundary>
                <WidgetBoundary>
                  <SocialPreview data={data.friends} />
                </WidgetBoundary>
                <WidgetBoundary>
                  <TrainingPreview data={data.training} />
                </WidgetBoundary>
                <WidgetBoundary>
                  <EventPreview data={data.events} />
                </WidgetBoundary>
              </>
            )}
            <WidgetBoundary>
              <UpdateFeed />
            </WidgetBoundary>
            <Card className="dash-widget">
              <h2 className="widget-title">
                <RadioTower size={18} aria-hidden="true" />
                {t("Verbindungsstatus")}
              </h2>
              <div role="status">
                <StatusBadge tone={networkTone[network]}>
                  {label(networkLabels[network])}
                </StatusBadge>
              </div>
              <Link to="/system">
                {t("Systemdetails")}{" "}
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            </Card>
          </div>
        </section>
      </ResponsiveStack>
    </article>
  );
}

export default function DashboardPage() {
  const { t } = useI18n();
  const { state } = useAuth();
  const { profile } = usePlayer();
  const location = useLocation();
  const removed = (location.state as { accountRemoved?: boolean } | null)
    ?.accountRemoved;
  if (state.status !== "authenticated")
    return (
      <>
        {removed && (
          <p role="status">
            {t(
              "Dein Konto wurde anonymisiert und deine Sitzungen wurden beendet.",
            )}
          </p>
        )}
        <Dashboard data={guestData} />
      </>
    );
  return (
    <Dashboard
      accountId={state.user.id}
      profile={profile}
      data={{
        ...guestData,
        visitor: {
          kind: "account",
          username: state.user.username,
          displayName: profile?.displayName ?? state.user.displayName,
        },
      }}
    />
  );
}
