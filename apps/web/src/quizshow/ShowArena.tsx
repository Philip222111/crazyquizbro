import { ShowTopic } from "./ShowTopic";
import { compactAnswers } from "../match/answerLayout";
import { useLearning } from "../training/useLearning";
import { PilotReaction } from "../match/PilotReaction";
import { learningText } from "../i18n/learning";
import { briefExplanation } from "../match/briefExplanation";
import { PuzzleText } from "../components/PuzzleText";
import { MatchReward } from "../match/MatchReward";
import { Link } from "react-router-dom";
import { gameCoins } from "@mindclash/shared/game";
import { TimeDial } from "../match/TimeDial";
import { useEffect, useRef, useState } from "react";
import {
  Check,
  Clock3,
  Flag,
  Hourglass,
  RefreshCw,
  Scissors,
  UserMinus,
  Lightbulb,
  MousePointerClick,
  RotateCcw,
  LayoutGrid,
  Coins,
  UsersRound,
  X,
} from "lucide-react";
import {
  showJokers,
  showLevels,
  type ShowAction,
  type ShowFrame,
} from "@mindclash/shared/quizshow";
import { Button } from "../components/ui";
import { useI18n } from "../i18n/LanguageProvider";
import { remainingMs, type ShowSample } from "./showSync";
import { showStandings } from "./showStandings";
import { showAudio } from "./show-audio";
import { ProfileAvatar } from "../profiles/ProfileArt";

type Act = (action: ShowAction) => Promise<boolean>;
const status = {
  ACTIVE: "Spielt",
  OUT: "Ausgeschieden",
  BANKED: "Ausgestiegen",
  JACKPOT: "Jackpot",
} as const;
const jokerNames = {
  fifty: "50:50-Joker",
  audience: "Publikumsjoker",
  swap: "Fragenwechsel",
  time: "Zeitjoker",
} as const;
const jokerIcons = {
  fifty: Scissors,
  audience: UsersRound,
  swap: RefreshCw,
  time: Hourglass,
} as const;

export function ShowPlayers({
  frame,
  act,
  busy,
}: {
  frame: ShowFrame;
  act: Act;
  busy: boolean;
}) {
  const { t } = useI18n();
  return (
    <section className="show-panel show-players">
      <h2>
        {t("Teilnehmer")}{" "}
        <span>
          {frame.players.length}/{frame.settings.capacity}
        </span>
      </h2>
      <ul>
        {frame.players.map((player) => (
          <li key={player.id}>
            <ProfileAvatar avatar={player.avatar} size={36} />
            <div>
              <strong>{player.name}</strong>
              {player.id === frame.own && <span> · {t("Du")}</span>}
              <small>
                {t(status[player.status])} ·{" "}
                {t(player.connected ? "Verbunden" : "Offline")}
              </small>
              {frame.phase !== "LOBBY" && (
                <small>
                  {t("Stufe {level}", { level: player.reached })} ·{" "}
                  {t("Gesichert: {level}", { level: player.secured })}
                </small>
              )}
              {frame.phase === "QUESTION" && player.status === "ACTIVE" && (
                <small>
                  {t(player.submitted ? "Antwort abgegeben" : "Überlegt")}
                </small>
              )}
              {frame.phase !== "LOBBY" && frame.settings.jokers && (
                <small>
                  {t("{count} Joker übrig", {
                    count: showJokers.length - player.used.length,
                  })}
                </small>
              )}
            </div>
            {frame.host &&
              player.id !== frame.own &&
              player.status === "ACTIVE" &&
              frame.phase !== "RESULTS" &&
              frame.phase !== "CANCELLED" && (
                <Button
                  variant="ghost"
                  className="ds-button--sm"
                  aria-label={t("Entfernen")}
                  title={t("Entfernen")}
                  disabled={busy}
                  onClick={() => {
                    if (
                      window.confirm(
                        t("{name} aus der Lobby entfernen?", {
                          name: player.name,
                        }),
                      )
                    )
                      void act({ kind: "kick", seat: player.id });
                  }}
                >
                  <UserMinus size={18} aria-hidden />
                </Button>
              )}
          </li>
        ))}
      </ul>
    </section>
  );
}

function ShowClock({ frame, seconds }: { frame: ShowFrame; seconds: number }) {
  const { t } = useI18n();
  if (!frame.timer)
    return (
      <span>
        <Clock3 size={18} aria-hidden="true" /> {t("Ohne Zeitlimit")}
      </span>
    );
  return (
    <div className="show-clock" data-low={seconds <= 5}>
      <span
        role="timer"
        aria-label={t("{count} Sekunden verbleibend", { count: seconds })}
      >
        {seconds} <small>{t("s")}</small>
      </span>
      <TimeDial fraction={(seconds * 1000) / frame.timer.total} />
    </div>
  );
}

// Only the active question needs a tick. Recompute on returning from a
// suspended tab, and align the next tick with the visible second boundary.
function useShowSeconds(sample: ShowSample) {
  const [, redraw] = useState(0);
  const { frame } = sample;
  useEffect(() => {
    if (!frame.timer || frame.paused || frame.submitted) return;
    let timeout: ReturnType<typeof setTimeout>;
    function tick() {
      clearTimeout(timeout);
      if (document.hidden) return;
      const left = remainingMs(sample, performance.now());
      redraw(Math.ceil(left / 1000));
      if (left > 0) timeout = setTimeout(tick, Math.ceil(left % 1000 || 1000));
    }
    tick();
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearTimeout(timeout);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [sample, frame]);
  return Math.ceil(remainingMs(sample, performance.now()) / 1000);
}

export function ShowRound({
  sample,
  sound,
  act,
  busy,
  connected,
}: {
  sample: ShowSample;
  sound: boolean;
  act: Act;
  busy: boolean;
  connected: boolean;
}) {
  const { t } = useI18n();
  const { frame } = sample;
  const seconds = useShowSeconds(sample);
  useEffect(() => {
    if (
      sound &&
      frame.settings.effects &&
      !document.hidden &&
      !frame.paused &&
      !frame.submitted &&
      frame.phase === "QUESTION" &&
      seconds === 5
    )
      void showAudio.play("timeWarning");
  }, [
    seconds,
    frame.phase,
    frame.paused,
    frame.submitted,
    frame.settings.effects,
    sound,
  ]);
  const me = frame.players.find(({ id }) => id === frame.own);
  const title = useRef<HTMLHeadingElement>(null);
  const question = frame.question;
  const solution = question?.options.find(
    (option) => option.id === frame.reveal?.correct,
  );
  const answering =
    frame.phase === "QUESTION" &&
    !frame.paused &&
    me?.status === "ACTIVE" &&
    !frame.submitted &&
    (!frame.timer || seconds > 0);
  const bankable =
    !frame.paused &&
    me?.status === "ACTIVE" &&
    (answering || frame.phase === "REVEAL");
  useEffect(() => {
    const heading = title.current;
    if (!heading || frame.phase !== "QUESTION") return;
    heading.focus({ preventScroll: true });
    const { top, bottom } = heading.getBoundingClientRect();
    if (top < 0 || bottom > window.innerHeight)
      heading.scrollIntoView({ block: "nearest" });
  }, [question?.text, frame.round, frame.phase]);
  return (
    <section
      className="show-panel show-stage"
      data-outcome={
        frame.reveal?.ownCorrect === null ? undefined : frame.reveal?.ownCorrect
      }
    >
      <header className="show-round-head">
        <span>
          {t("Stufe {level}", { level: frame.round })} {t("von")}{" "}
          {showLevels.length}
        </span>
        {!sample.prepared && question && frame.phase === "QUESTION" && (
          <ShowTopic
            key={frame.round}
            categoryId={question.categoryId}
            paused={frame.paused}
          />
        )}
        {frame.phase === "QUESTION" && !frame.submitted && (
          <ShowClock frame={frame} seconds={seconds} />
        )}
        {frame.reveal && frame.reveal.ownCorrect !== null && (
          <strong className="duel-phase">
            {frame.reveal.ownCorrect ? (
              <Check size={22} aria-hidden />
            ) : (
              <X size={22} aria-hidden />
            )}
            {t(frame.reveal.ownCorrect ? "Richtig" : "Falsch")}
          </strong>
        )}
      </header>
      {frame.paused && <p role="status">{t("Spiel pausiert")}</p>}
      <h1 ref={title} tabIndex={-1}>
        <span>
          <PuzzleText text={question?.text ?? t("Frage wird geladen")} />
        </span>
      </h1>
      <div
        className="show-answers"
        data-compact={question && compactAnswers(question.options)}
      >
        {question?.options.map((option, index) => {
          const hidden = frame.hidden.includes(option.id);
          const correct = frame.reveal?.correct === option.id;
          const selected = frame.submitted === option.id;
          return (
            <button
              data-sound="off"
              type="button"
              key={option.id}
              className="show-answer"
              data-result={
                correct
                  ? "correct"
                  : frame.reveal && selected
                    ? "wrong"
                    : selected
                      ? "selected"
                      : undefined
              }
              disabled={hidden || !answering || busy || !connected}
              onClick={() => {
                if (sound && frame.settings.effects)
                  void showAudio.play("answerSelected");
                void act({
                  kind: "answer",
                  round: frame.round,
                  option: option.id,
                });
              }}
            >
              <strong>{String.fromCharCode(65 + index)}</strong>
              <span>
                <PuzzleText text={hidden ? "—" : option.text} />
              </span>
              {(correct || (frame.reveal && selected)) && (
                <span className="show-check">
                  {correct ? (
                    <Check size={20} aria-label={t("Richtig")} />
                  ) : (
                    <X size={20} aria-label={t("Falsch")} />
                  )}
                  {option.text.length <= 12 && (
                    <small aria-hidden>
                      {t(correct ? "Richtig" : "Falsch")}
                    </small>
                  )}
                </span>
              )}
            </button>
          );
        })}
      </div>
      {answering && (
        <p className="show-feedback">
          <MousePointerClick size={20} aria-hidden />
          {t("Wähle eine Antwort. Deine Auswahl wird direkt abgegeben.")}
        </p>
      )}
      {me?.status !== "ACTIVE" && <p>{t("Du schaust zu.")}</p>}
      {frame.submitted && !frame.reveal && (
        <p role="status" className="show-feedback">
          {t("Antwort gespeichert. Warte auf die Auflösung.")}
        </p>
      )}
      {frame.audience && (
        <section className="show-audience">
          <h2>{t("Simuliertes Publikum")}</h2>
          <ul>
            {frame.audience.map((share, index) => (
              <li key={index}>
                <span>{String.fromCharCode(65 + index)}</span>
                <progress
                  max={100}
                  value={share}
                  aria-label={String.fromCharCode(65 + index)}
                />
                <strong>{share}%</strong>
              </li>
            ))}
          </ul>
        </section>
      )}
      {frame.reveal && question && solution && (
        <p
          role="status"
          className="show-explanation show-feedback"
          lang={frame.reveal.language}
        >
          <Lightbulb size={22} aria-hidden />
          <span>
            <PuzzleText
              text={briefExplanation(
                frame.reveal.explanation,
                solution.text,
                frame.reveal.language ?? "en",
                question.text,
              )}
            />
          </span>
        </p>
      )}
      {frame.settings.jokers && me?.status === "ACTIVE" && (
        <fieldset
          className="show-jokers"
          disabled={!answering || busy || !connected}
        >
          <legend>{t("Joker")}</legend>
          {showJokers.map((joker) => {
            const Icon = jokerIcons[joker];
            return (
              <Button
                className="ds-button--sm"
                key={joker}
                data-sound="joker"
                variant="outline"
                disabled={
                  me.used.includes(joker) || (joker === "time" && !frame.timer)
                }
                onClick={() =>
                  void act({ kind: "joker", round: frame.round, joker })
                }
              >
                <Icon size={16} aria-hidden="true" /> {t(jokerNames[joker])}
              </Button>
            );
          })}
        </fieldset>
      )}
      <div className="ds-actions">
        {me && (
          <strong className="show-coins">
            <Coins size={18} aria-hidden />
            {gameCoins(me.correct, 0)} {t("Coins")}
          </strong>
        )}
        {bankable && (
          <Button
            variant="outline"
            data-sound="confirm"
            disabled={busy || !connected}
            onClick={() => {
              if (window.confirm(t("Mit deiner aktuellen Stufe aussteigen?")))
                void act({ kind: "bank", round: frame.round });
            }}
          >
            <Flag size={16} aria-hidden="true" />{" "}
            {t("Stufe sichern und aussteigen")}
          </Button>
        )}
      </div>
    </section>
  );
}

export function ShowResults({
  frame,
  act,
  busy,
}: {
  frame: ShowFrame;
  act: Act;
  busy: boolean;
}) {
  const { t, locale } = useI18n();
  const best = useLearning(
    frame.phase === "RESULTS" && frame.resultRun !== undefined,
  ).value?.pyramidBest;
  const jackpot = frame.players.some(({ status }) => status === "JACKPOT");
  const coins = gameCoins(
    frame.players.find((p) => p.id === frame.own)?.correct ?? 0,
    0,
  );
  const time = new Intl.NumberFormat(locale, { maximumFractionDigits: 3 });
  const { rank, reason, rows } = showStandings(frame.players, frame.own);
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    title.current?.focus();
  }, []);
  return (
    <section
      className="show-panel show-results"
      data-complete={frame.phase === "RESULTS" || undefined}
      data-jackpot={jackpot}
    >
      {jackpot && (
        <div className="show-fireworks" aria-hidden="true">
          <i />
          <i />
          <i />
          <b />
        </div>
      )}
      {frame.phase === "CANCELLED" && <Flag size={52} aria-hidden />}
      <h1 ref={title} tabIndex={-1}>
        {t(
          frame.phase === "CANCELLED"
            ? "Match abgebrochen"
            : jackpot
              ? "Jackpot"
              : "Siegerehrung",
        )}
      </h1>
      {frame.phase === "RESULTS" && (
        <div className="show-place">
          {best?.improved &&
            best.roomId === frame.id &&
            best.run === frame.resultRun && (
              <p>
                <PilotReaction mood="record" /> {learningText[locale].newBest}
              </p>
            )}
          <h2>
            {t("Dein Platz: {rank} von {count}", { rank, count: rows.length })}
          </h2>
          {reason && <span>{t(reason.message, { name: reason.name })}</span>}
        </div>
      )}
      <div className="ds-actions result-actions">
        {frame.host && (
          <Button
            data-sound="launch"
            disabled={busy}
            onClick={() => void act({ kind: "rematch" })}
          >
            <RotateCcw size={20} aria-hidden /> {t("Revanche")}
          </Button>
        )}
        <Link className="ds-button ds-button--outline" to="/play">
          <LayoutGrid size={20} aria-hidden /> {t("Spielmodi")}
        </Link>
      </div>
      {frame.phase === "RESULTS" && <MatchReward coins={coins} />}
      {frame.failure ? (
        <p role="alert">
          {t("Eine vorgesehene Frage ist nicht mehr verfügbar.")}
        </p>
      ) : (
        <ol>
          {rows.map(({ player, rank }) => (
            <li key={player.id} value={rank} data-own={player.id === frame.own}>
              <ProfileAvatar avatar={player.avatar} size={42} />
              <div>
                <strong>
                  {player.name}
                  {player.id === frame.own && <> · {t("Du")}</>}
                </strong>{" "}
                · {t(status[player.status])}
                <dl>
                  <div>
                    <dt>{t("Gesicherte Stufe")}</dt>
                    <dd>{player.secured}</dd>
                  </div>
                  <div>
                    <dt>{t("Höchste Stufe")}</dt>
                    <dd>{player.reached}</dd>
                  </div>
                  <div>
                    <dt>{t("Richtig")}</dt>
                    <dd>{player.correct}</dd>
                  </div>
                  <div>
                    <dt>{t("Ø Antwortzeit")}</dt>
                    <dd>
                      {player.averageMs === null
                        ? "—"
                        : `${time.format(player.averageMs / 1000)} ${t("s")}`}
                    </dd>
                  </div>
                  <div>
                    <dt>{t("Verbrauchte Joker")}</dt>
                    <dd>
                      {player.used.length
                        ? player.used
                            .map((joker) => t(jokerNames[joker]))
                            .join(", ")
                        : "—"}
                    </dd>
                  </div>
                </dl>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
