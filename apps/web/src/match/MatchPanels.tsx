import {
  Check,
  Circle,
  Clock3,
  Crosshair,
  Flag,
  Radio,
  Swords,
  UsersRound,
  X,
} from "lucide-react";
import { profileAccents, profileDefaults } from "@mindclash/shared";
import type {
  AnswerOutcome,
  GameResult,
  GameSnapshot,
  ParticipantPhase,
} from "@mindclash/shared/game";
import { Button } from "../components/ui";
import { worldTheme, worldStyle } from "../design-system/themes";
import { ProfileAvatar, ProfileBanner } from "../profiles/ProfileArt";
import { points } from "./MatchScore";
import type { MatchSession } from "./useMatch";
import { difficultyNames, behaviorLabels } from "../training/BotPicker";

export const difficultyLabels = {
  EASY: "Einfach",
  MEDIUM: "Mittel",
  HARD: "Schwierig",
  EXPERT: "Experte",
};
export const outcomeLabels: Record<AnswerOutcome, string> = {
  CORRECT: "Richtig",
  INCORRECT: "Falsch",
  TIMEOUT: "Zeit abgelaufen",
};

const phases: Record<ParticipantPhase, string> = {
  INVITED: "Eingeladen",
  JOINED: "Beigetreten",
  READY: "Bereit",
  ACTIVE: "Spielt",
  DISCONNECTED: "Getrennt",
  FINISHED: "Abgeschlossen",
  ABANDONED: "Ausgeschieden",
};
export function ConnectionStatus({ link }: { link: MatchSession["link"] }) {
  const labels = {
    connecting: "Verbinden",
    live: "Live",
    http: "HTTP aktiv",
    offline: "Offline",
    syncing: "Synchronisieren",
  };
  return (
    <span className="match-connection" data-link={link} role="status">
      <Radio size={15} aria-hidden="true" /> {labels[link]}
    </span>
  );
}
export function RoundProgress({ snapshot }: { snapshot: GameSnapshot }) {
  const history = new Map(
    snapshot.presentation.history.map((item) => [item.number, item.outcome]),
  );
  return (
    <section className="match-progress" aria-label="Rundenfortschritt">
      <div>
        <span>Rundenfortschritt</span>
        <strong>
          {snapshot.round?.number ?? 0} / {snapshot.totalRounds}
        </strong>
      </div>
      <ol
        style={{
          gridTemplateColumns:
            "repeat(" +
            Math.min(snapshot.totalRounds, 15) +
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
                : outcome === "TIMEOUT"
                  ? Clock3
                  : active
                    ? Crosshair
                    : Circle;
          return (
            <li
              key={n}
              data-outcome={outcome ?? (active ? "current" : "pending")}
              aria-current={active ? "step" : undefined}
            >
              <Icon size={12} aria-hidden="true" />
              <span className="match-sr">
                Runde {n},{" "}
                {outcome
                  ? outcomeLabels[outcome]
                  : active
                    ? "aktuell"
                    : "ausstehend"}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
export function Participants({ snapshot }: { snapshot: GameSnapshot }) {
  const { presentation } = snapshot;
  const ordered = [...presentation.participants].sort(
    (a, b) =>
      Number(b.id === presentation.ownParticipantId) -
      Number(a.id === presentation.ownParticipantId),
  );
  const leader = ordered.reduce((best, next) => Math.max(best, next.total), 0);
  const tied =
    ordered.length > 1 && ordered.every(({ total }) => total === leader);
  return (
    <aside className="match-participants" aria-labelledby="match-participants">
      <h2 id="match-participants">
        <UsersRound size={17} aria-hidden="true" /> Teilnehmer{" "}
        <span>{ordered.length}</span>
      </h2>
      <ul>
        {ordered.map(
          ({ id, name, phase, avatar, banner, accent, total, bot }) => {
            const owned = id === presentation.ownParticipantId;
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
                    {owned ? "Du · " : ""}
                    {bot
                      ? "Bot · " + difficultyNames[bot.difficulty]
                      : phases[phase]}
                  </small>
                  {bot && (
                    <small>
                      {snapshot.round?.phase === "QUESTION_ACTIVE"
                        ? bot.answered
                          ? "Antwort abgegeben"
                          : "Überlegt"
                        : snapshot.round?.resolution
                          ? bot.answered
                            ? "Runde abgeschlossen"
                            : "Zeit abgelaufen"
                          : behaviorLabels[bot.behavior]}
                    </small>
                  )}
                </div>
                <span
                  className="match-player-total"
                  aria-label={points(total) + " Punkte"}
                >
                  {points(total)}
                </span>
                <div className="match-player-banner" aria-hidden="true">
                  <ProfileBanner banner={banner} />
                </div>
              </li>
            );
          },
        )}
      </ul>
      {tied && <p className="match-compare">Punktgleichstand</p>}
      {ordered.length > 1 &&
        !tied &&
        ordered[0] &&
        leader > ordered[0].total && (
          <p className="match-compare">
            {points(leader - ordered[0].total)} Punkte Rückstand
          </p>
        )}
    </aside>
  );
}
export function Preparation({
  snapshot,
  session,
}: {
  snapshot: GameSnapshot;
  session: MatchSession;
}) {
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
    <section className="match-stage match-preparation">
      <Swords className="match-stage-emblem" size={42} aria-hidden="true" />
      <h1>Matchvorbereitung</h1>
      <p>
        {snapshot.scoring?.strategy === "PURE_ACCURACY"
          ? "Pure Accuracy"
          : snapshot.scoring
            ? "Standard"
            : "Referenzregeln"}
      </p>
      <dl className="match-rules">
        <div>
          <dt>Fragen</dt>
          <dd>{snapshot.totalRounds}</dd>
        </div>
        <div>
          <dt>Antwortzeit</dt>
          <dd>{presentation.answerMs / 1000} s</dd>
        </div>
        <div>
          <dt>Schwierigkeit</dt>
          <dd>
            {presentation.difficulties
              .map((item) => difficultyLabels[item])
              .join(", ")}
          </dd>
        </div>
      </dl>
      <div className="match-worlds" aria-label="Wissenswelten">
        {presentation.categories.length ? (
          presentation.categories.map((item) => {
            const Icon = worldTheme(item.rootSlug).icon;
            return (
              <span key={item.id} style={worldStyle(item.rootSlug)}>
                <Icon size={16} aria-hidden="true" /> {item.name}
              </span>
            );
          })
        ) : (
          <span>Alle freigegebenen Wissenswelten</span>
        )}
      </div>
      {action ? (
        <Button
          disabled={
            session.action?.pending ||
            session.action?.version !== undefined ||
            session.link === "offline"
          }
          onClick={() => session.command(action)}
        >
          {action === "join"
            ? "Einladung annehmen"
            : action === "ready"
              ? "Bereit melden"
              : "Match starten"}
        </Button>
      ) : (
        <p role="status">
          {snapshot.phase === "READY"
            ? "Warte auf den Start durch den Host."
            : "Warte auf die übrigen Teilnehmer."}
        </p>
      )}
      {session.action?.intent.kind !== "answer" && session.action?.message && (
        <p role="alert">{session.action.message}</p>
      )}
    </section>
  );
}

export function MatchCompletion({
  snapshot,
  result,
  resultError,
  refresh,
}: {
  snapshot: GameSnapshot;
  result?: GameResult;
  resultError?: string;
  refresh: () => void;
}) {
  if (snapshot.phase !== "COMPLETED")
    return (
      <section className="match-stage match-finish">
        <Flag className="match-stage-emblem" size={42} aria-hidden="true" />
        <h1>
          {snapshot.phase === "CANCELLED"
            ? "Match abgebrochen"
            : "Match beendet"}
        </h1>
        <p>
          {snapshot.endReason === "CONTENT_WITHDRAWN"
            ? "Eine vorgesehene Frage ist nicht mehr verfügbar."
            : snapshot.phase === "CANCELLED"
              ? "Dieser Match wurde vorzeitig beendet."
              : "Der Match konnte nicht regulär abgeschlossen werden."}
        </p>
      </section>
    );
  const own = result?.scoring?.own;
  const ranking = result?.scoring?.standings ?? [];
  const place = ranking.find(
    (item) => item.participantId === snapshot.presentation.ownParticipantId,
  );
  return (
    <section className="match-stage match-finish">
      <Flag className="match-stage-emblem" size={42} aria-hidden="true" />
      <h1>Match abgeschlossen</h1>
      {resultError && (
        <div role="alert">
          {resultError}{" "}
          <Button onClick={refresh} variant="outline">
            Erneut laden
          </Button>
        </div>
      )}
      {!result && !resultError && (
        <p role="status">Abschlussdaten werden geladen.</p>
      )}
      {result && (
        <>
          {own && (
            <p className="match-final-total">
              {points(own.total)} <span>Punkte</span>
            </p>
          )}
          <dl className="match-rules">
            <div>
              <dt>Richtig</dt>
              <dd>{result.own.correct}</dd>
            </div>
            <div>
              <dt>Falsch</dt>
              <dd>{result.own.incorrect}</dd>
            </div>
            <div>
              <dt>Timeout</dt>
              <dd>{result.own.timeout}</dd>
            </div>
          </dl>
          {own && snapshot.presentation.mode === "TRAINING" && (
            <p>
              Genauigkeit{" "}
              {new Intl.NumberFormat("de-CH", {
                style: "percent",
                maximumFractionDigits: 1,
              }).format(own.accuracy ?? 0)}{" "}
              · Längste Combo {own.longestCombo}
            </p>
          )}
          {own?.perfect && (
            <p className="match-milestone">
              Perfect Match
              {own.perfectBonus > 0
                ? " · +" + points(own.perfectBonus) + " Punkte"
                : ""}
            </p>
          )}
          {place?.outcome === "DRAW" && <p>Unentschieden</p>}
          {place?.outcome === "WON" && <p>Du hast gewonnen.</p>}
          {ranking.length > 1 && (
            <ol className="match-rank" aria-label="Schlussrangfolge">
              {ranking.map((player) => (
                <li key={player.participantId}>
                  <span>
                    {player.placement}.{" "}
                    {snapshot.presentation.participants.find(
                      (p) => p.id === player.participantId,
                    )?.name ?? "Teilnehmer"}
                  </span>
                  <strong>{points(player.total)}</strong>
                </li>
              ))}
            </ol>
          )}
        </>
      )}
    </section>
  );
}
