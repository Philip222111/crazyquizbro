import { useId, type ReactNode } from "react";
import { gameCoins, masteryGoal } from "@mindclash/shared/game";
import { BotEscalation } from "./BotEscalation";
import { decisiveCriterion } from "./decision";
import { MatchReward } from "./MatchReward";
import { PilotReaction } from "./PilotReaction";
import { categoryName } from "../i18n/categories";
import { difficultyLabels, outcomeLabels } from "../i18n/questionLabels";
import { useI18n } from "../i18n/LanguageProvider";
import {
  Check,
  Compass,
  Crosshair,
  Gauge,
  CircleHelp,
  Timer,
  ChartNoAxesColumnIncreasing,
  ListChecks,
  Clock3,
  Flag,
  Radio,
  Swords,
  UsersRound,
  X,
} from "lucide-react";
import { profileAccents, profileDefaults } from "@mindclash/shared";
import type {
  GameResult,
  GameSnapshot,
  ParticipantPhase,
} from "@mindclash/shared/game";
import { Button } from "../components/ui";
import { worldTheme, worldStyle } from "../design-system/themes";
import { ProfileAvatar, ProfileBanner } from "../profiles/ProfileArt";
import { usePoints } from "./MatchScore";
import type { MatchSession } from "./useMatch";
import { difficultyNames, behaviorLabels } from "../training/BotPicker";

const botIcons = {
  METHODICAL: ListChecks,
  SPEED_FOCUSED: Gauge,
  BALANCED: Compass,
  SPECIALIST: Crosshair,
};

export const phases: Record<ParticipantPhase, string> = {
  INVITED: "Eingeladen",
  JOINED: "Beigetreten",
  READY: "Bereit",
  ACTIVE: "Spielt",
  DISCONNECTED: "Getrennt",
  FINISHED: "Abgeschlossen",
  ABANDONED: "Ausgeschieden",
};
export function ConnectionStatus({ link }: { link: MatchSession["link"] }) {
  const { label } = useI18n();
  const labels = {
    connecting: "Verbinden",
    live: "Live",
    http: "HTTP aktiv",
    offline: "Offline",
    syncing: "Synchronisieren",
  };
  return (
    <span className="match-connection" data-link={link} role="status">
      <Radio size={15} aria-hidden="true" /> {label(labels[link])}
    </span>
  );
}
/** Header summary for small matches. The full roster still exposes all team,
 * player, bot and scoring details below the playing surface. */
export function DuelScore({ snapshot }: { snapshot: GameSnapshot }) {
  const { t } = useI18n();
  const points = usePoints();
  const { participants, ownParticipantId, history } = snapshot.presentation;
  if (!participants.length || participants.length > 2) return null;
  return (
    <div className="duel-score">
      {participants.map((player, index) => (
        <div key={player.id}>
          <ProfileAvatar avatar={player.avatar} size={38} />
          <strong>{player.name}</strong>
          {player.id === ownParticipantId && <small>({t("Du")})</small>}
          {participants.length === 1 ? (
            <small>
              <b>
                {history.filter((item) => item.outcome === "CORRECT").length}
              </b>{" "}
              {t("Richtig")}
            </small>
          ) : (
            <b>
              {index === 1 && ": "}
              {points(player.total)}
            </b>
          )}
        </div>
      ))}
    </div>
  );
}
export function RoundProgress({ snapshot }: { snapshot: GameSnapshot }) {
  const { t, label } = useI18n();
  const history = new Map(
    snapshot.presentation.history.map((item) => [item.number, item.outcome]),
  );
  return (
    <section className="match-progress" aria-label={t("Rundenfortschritt")}>
      <div>
        <span>{t("Runde")}</span>
        <strong>
          {snapshot.round?.number ?? 0} / {snapshot.totalRounds}
        </strong>
      </div>
      <ol
        style={{
          gridTemplateColumns:
            "repeat(" +
            (snapshot.totalRounds > 15 ? 10 : snapshot.totalRounds) +
            ", minmax(0, 1fr))",
        }}
      >
        {Array.from({ length: snapshot.totalRounds }, (_, index) => {
          const n = index + 1;
          const outcome = history.get(n);
          const active = n === snapshot.round?.number && !outcome;
          const Icon =
            outcome === "CORRECT"
              ? Check
              : outcome === "INCORRECT"
                ? X
                : Clock3;
          return (
            <li
              key={n}
              data-outcome={outcome ?? (active ? "current" : "pending")}
              aria-current={active ? "step" : undefined}
            >
              {outcome ? (
                <Icon size={15} aria-hidden="true" />
              ) : (
                <b aria-hidden="true">{n}</b>
              )}
              <span className="match-sr">
                {t("Runde")} {n},{" "}
                {outcome
                  ? label(outcomeLabels[outcome])
                  : active
                    ? t("aktuell")
                    : t("ausstehend")}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
export function Participants({
  snapshot,
  showScores = true,
}: {
  snapshot: GameSnapshot;
  showScores?: boolean;
}) {
  const points = usePoints();
  const { t, label } = useI18n();
  const { presentation } = snapshot;
  const headingId = useId();
  const ordered = [...presentation.participants].sort(
    (a, b) =>
      (a.team ?? "").localeCompare(b.team ?? "") ||
      Number(b.id === presentation.ownParticipantId) -
        Number(a.id === presentation.ownParticipantId),
  );
  const leader = ordered.reduce((best, next) => Math.max(best, next.total), 0);
  const tied =
    ordered.length > 1 && ordered.every(({ total }) => total === leader);
  const teams = (["A", "B"] as const).map((team) => ({
    team,
    total: ordered
      .filter((player) => player.team === team)
      .reduce((sum, player) => sum + player.total, 0),
  }));
  const showTeams = ordered.some(({ team }) => !!team);
  const showIndividualComparison =
    showScores && !presentation.pyramid && !showTeams;
  return (
    <aside className="match-participants" aria-labelledby={headingId}>
      <h2 id={headingId}>
        <UsersRound size={17} aria-hidden="true" /> {t("Teilnehmer")}{" "}
        <span>{ordered.length}</span>
      </h2>
      {showScores && showTeams && (
        <dl className="match-team-totals">
          {teams.map(({ team, total }) => (
            <div key={team}>
              <dt>{t("Team {team}", { team })}</dt>
              <dd>
                {points(total)} {t("Punkte")}
              </dd>
            </div>
          ))}
        </dl>
      )}
      <ul>
        {ordered.map(
          ({ id, name, phase, avatar, banner, accent, total, bot, team }) => {
            const owned = id === presentation.ownParticipantId;
            const BotIcon = bot && botIcons[bot.behavior];
            const key = Object.hasOwn(profileAccents, accent)
              ? (accent as keyof typeof profileAccents)
              : profileDefaults.accent;
            return (
              <li
                key={id}
                className="match-player"
                style={{ borderInlineStartColor: profileAccents[key][1] }}
              >
                <ProfileAvatar avatar={avatar} size={42} />
                <div>
                  <strong>{name}</strong>
                  <small>
                    {owned ? t("Du · ") : ""}
                    {bot
                      ? "Bot · " + label(difficultyNames[bot.difficulty])
                      : label(phases[phase])}
                  </small>
                  {team && <small>{t("Team {team}", { team })}</small>}
                  {bot && BotIcon && (
                    <small className="match-bot-style">
                      <BotIcon size={15} aria-hidden="true" />
                      {label(behaviorLabels[bot.behavior])}
                    </small>
                  )}
                  {bot &&
                    (snapshot.round?.phase === "QUESTION_ACTIVE" ||
                      snapshot.round?.resolution) && (
                      <small>
                        {snapshot.round?.phase === "QUESTION_ACTIVE"
                          ? bot.answered
                            ? t("Antwort abgegeben")
                            : t("Überlegt")
                          : bot.answered
                            ? t("Runde abgeschlossen")
                            : t("Zeit abgelaufen")}
                      </small>
                    )}
                </div>
                {showScores && !presentation.pyramid && (
                  <span
                    className="match-player-total"
                    aria-label={points(total) + " " + t("Punkte")}
                  >
                    {points(total)}
                  </span>
                )}
                <div className="match-player-banner" aria-hidden="true">
                  <ProfileBanner banner={banner} />
                </div>
              </li>
            );
          },
        )}
      </ul>
      {showIndividualComparison && tied && (
        <p className="match-compare">{t("Punktgleichstand")}</p>
      )}
      {showIndividualComparison &&
        ordered.length > 1 &&
        !tied &&
        ordered[0] &&
        leader > ordered[0].total && (
          <p className="match-compare">
            {points(leader - ordered[0].total)} {t("Punkte Rückstand")}
          </p>
        )}
    </aside>
  );
}

export function PreparationRules({ snapshot }: { snapshot: GameSnapshot }) {
  const { t, label, locale } = useI18n();
  const { presentation } = snapshot;
  return (
    <>
      {" "}
      <p>
        {presentation.pyramid
          ? t(
              "Alle stimmen ab. Der Host startet, sobald mindestens zwei Personen bereit sind.",
            )
          : snapshot.scoring?.strategy === "PURE_ACCURACY"
            ? t("Pure Accuracy")
            : snapshot.scoring
              ? t("Standard")
              : t("Referenzregeln")}
      </p>
      <dl className="match-rules">
        <div>
          <dt>
            <CircleHelp size={18} aria-hidden />
            {t("Fragen")}
          </dt>
          <dd>{snapshot.totalRounds}</dd>
        </div>
        <div>
          <dt>
            <Timer size={18} aria-hidden />
            {t("Antwortzeit")}
          </dt>
          <dd>
            {presentation.answerMs / 1000} {t("s")}
          </dd>
        </div>
        <div>
          <dt>
            <ChartNoAxesColumnIncreasing size={18} aria-hidden />
            {t("Schwierigkeit")}
          </dt>
          <dd>
            {presentation.difficulties
              .map((item) => label(difficultyLabels[item]))
              .join(", ")}
          </dd>
        </div>
      </dl>
      <div className="match-worlds" aria-label={t("Wissenswelten")}>
        {presentation.categories.length ? (
          presentation.categories.map((item) => {
            const Icon = worldTheme(item.rootSlug).icon;
            return (
              <span key={item.id} style={worldStyle(item.rootSlug)}>
                <Icon size={16} aria-hidden="true" />{" "}
                {categoryName(item.slug ?? "", locale, item.name)}
              </span>
            );
          })
        ) : (
          <span>{t("Alle freigegebenen Wissenswelten")}</span>
        )}
      </div>
    </>
  );
}
export function PreparationAction({
  snapshot,
  session,
}: {
  snapshot: GameSnapshot;
  session: MatchSession;
}) {
  const { t, label } = useI18n();
  const { presentation } = snapshot;
  const canJoin = snapshot.ownPhase === "INVITED";
  const canReady = snapshot.ownPhase === "JOINED";
  const action = canJoin
    ? "join"
    : canReady
      ? "ready"
      : presentation.canStart
        ? "start"
        : undefined;

  return (
    <>
      {" "}
      {action ? (
        <Button
          disabled={
            session.action?.pending ||
            session.action?.version !== undefined ||
            session.link === "offline"
          }
          data-sound={action === "start" ? "launch" : "confirm"}
          onClick={() => session.command(action)}
        >
          {action === "join"
            ? t("Einladung annehmen")
            : action === "ready"
              ? t("Bereit melden")
              : t("Match starten")}
        </Button>
      ) : (
        <p role="status">
          {snapshot.phase === "READY" ||
          (presentation.pyramid &&
            snapshot.participantCount >= 2 &&
            presentation.participants.every(({ phase }) => phase === "READY"))
            ? t("Warte auf den Start durch den Host.")
            : t("Warte auf die übrigen Teilnehmer.")}
        </p>
      )}
      {session.action?.intent.kind !== "answer" && session.action?.message && (
        <p role="alert">{label(session.action.message)}</p>
      )}
    </>
  );
}
export function Preparation({
  snapshot,
  session,
}: {
  snapshot: GameSnapshot;
  session: MatchSession;
}) {
  const { t } = useI18n();
  return (
    <section className="match-stage match-preparation">
      <Swords className="match-stage-emblem" size={42} aria-hidden="true" />
      <h1>{t("Matchvorbereitung")}</h1>
      <PreparationRules snapshot={snapshot} />
      <PreparationAction snapshot={snapshot} session={session} />
    </section>
  );
}

export function MatchCompletion({
  children,
  progress,
  snapshot,
  result,
  resultError,
  refresh,
}: {
  snapshot: GameSnapshot;
  children: ReactNode;
  progress?: ReactNode;
  result?: GameResult;
  resultError?: string;
  refresh: () => void;
}) {
  const points = usePoints();
  const { t, locale, label } = useI18n();
  if (snapshot.phase !== "COMPLETED")
    return (
      <section className="match-stage match-finish">
        <Flag className="match-stage-emblem" size={42} aria-hidden="true" />
        <h1>
          {snapshot.phase === "CANCELLED"
            ? t("Match abgebrochen")
            : t("Match beendet")}
        </h1>
        <p>
          {snapshot.endReason === "CONTENT_WITHDRAWN"
            ? t("Eine vorgesehene Frage ist nicht mehr verfügbar.")
            : snapshot.phase === "CANCELLED"
              ? t("Dieser Match wurde vorzeitig beendet.")
              : t("Der Match konnte nicht regulär abgeschlossen werden.")}
        </p>
        {children}
      </section>
    );
  const own = result?.scoring?.own;
  const ranking = result?.scoring?.standings ?? [];
  const place = ranking.find(
    (item) => item.participantId === snapshot.presentation.ownParticipantId,
  );
  const pyramid = result?.pyramid;
  const teamGame = !!snapshot.presentation.teamSize;
  const criterion = decisiveCriterion(ranking, snapshot.presentation);
  const outfit = snapshot.presentation.participants.find(
    (player) => player.id === snapshot.presentation.ownParticipantId,
  )?.outfit;
  return (
    <section className="match-stage match-finish" data-complete="true">
      {place && place.outcome !== "SOLO" && !pyramid ? (
        <PilotReaction mood={place.outcome} outfit={outfit} />
      ) : (
        <Flag className="match-stage-emblem" size={42} aria-hidden="true" />
      )}
      <h1>
        {t(
          pyramid
            ? pyramid.cleared === snapshot.totalRounds
              ? "Spitze erreicht!"
              : "Pyramidenversuch beendet"
            : "Match abgeschlossen",
        )}
      </h1>
      {progress}
      {!result && children}
      {resultError && (
        <div role="alert">
          {label(resultError)}{" "}
          <Button onClick={refresh} variant="outline">
            {t("Erneut laden")}
          </Button>
        </div>
      )}
      {!result && !resultError && (
        <p role="status">{t("Abschlussdaten werden geladen.")}</p>
      )}
      {result && (
        <>
          {pyramid ? (
            <p className="match-final-total">
              {points(pyramid.points)} <span>{t("Gewinnpunkte")}</span>
            </p>
          ) : (
            own && (
              <p className="match-final-total">
                {points(own.total)} <span>{t("Punkte")}</span>
              </p>
            )
          )}
          {!pyramid && place && place.outcome !== "SOLO" && (
            <div className="match-outcome" role="status">
              <h2>
                {place.outcome === "DRAW"
                  ? t("Unentschieden")
                  : place.outcome === "WON"
                    ? t(
                        teamGame
                          ? "Dein Team hat gewonnen."
                          : "Du hast gewonnen.",
                      )
                    : t("Niederlage")}
              </h2>
              {criterion && <p>{t(criterion)}</p>}
            </div>
          )}
          {result.ratingDelta != null && (
            <div className="match-rating">
              <strong>
                {t("Rating")}{" "}
                {result.ratingBefore !== undefined &&
                  result.ratingAfter !== undefined && (
                    <>
                      {points(result.ratingBefore)} →{" "}
                      {points(result.ratingAfter)} ·{" "}
                    </>
                  )}
                {new Intl.NumberFormat(locale, {
                  signDisplay: "always",
                }).format(result.ratingDelta)}
              </strong>
              <p>
                {t(
                  "Das Teamergebnis und die durchschnittliche Stärke beider Teams bestimmen die Änderung deiner Ranked-Punkte.",
                )}
              </p>
            </div>
          )}
          {children}
          <BotEscalation snapshot={snapshot} result={result} />
          <dl className="match-rules">
            <div>
              <dt>{t("Richtig")}</dt>
              <dd>{result.own.correct}</dd>
            </div>
            <div>
              <dt>{t("Falsch")}</dt>
              <dd>{result.own.incorrect}</dd>
            </div>
            <div>
              <dt>{t("Timeout")}</dt>
              <dd>{result.own.timeout}</dd>
            </div>
          </dl>
          {own && snapshot.presentation.mode === "TRAINING" && (
            <p>
              {t("Genauigkeit")}{" "}
              {new Intl.NumberFormat(locale, {
                style: "percent",
                maximumFractionDigits: 1,
              }).format(own.accuracy ?? 0)}{" "}
              {t("· Längste Combo")} {own.longestCombo}
            </p>
          )}
          {!pyramid && own?.perfect && (
            <p className="match-milestone">
              {t("Perfect Match")}
              {own.perfectBonus > 0
                ? " · +" + points(own.perfectBonus) + " " + t("Punkte")
                : ""}
            </p>
          )}
          {!pyramid && !teamGame && ranking.length > 1 && (
            <ol className="match-rank" aria-label={t("Schlussrangfolge")}>
              {ranking.map((player) => (
                <li key={player.participantId}>
                  <span>
                    {player.placement}.{" "}
                    {snapshot.presentation.participants.find(
                      (p) => p.id === player.participantId,
                    )?.name ?? t("Teilnehmer")}
                  </span>
                  <strong>{points(player.total)}</strong>
                </li>
              ))}
            </ol>
          )}
          {result.own.correct >= masteryGoal &&
            result.coins ===
              gameCoins(result.own.correct, result.own.incorrect) && (
              <p>{t("Spielziel erreicht · 10 Bonus-Coins enthalten")}</p>
            )}
          <MatchReward coins={result.coins} />
        </>
      )}
    </section>
  );
}
