// Loaded exclusively by the isolated Vite test server, never by the app build.
import { createRoot } from "react-dom/client";
import {
  GuestLanguageProvider,
  initialLanguageReady,
} from "./i18n/LanguageProvider";
import { MemoryRouter } from "react-router-dom";
import { AuthProvider } from "./auth/AuthProvider";
import { Room } from "./lobby/Room";
import { Participants, MatchCompletion } from "./match/MatchPanels";
import { AnswerReview } from "./match/AnswerReview";
import { QuestionScreen } from "./match/QuestionScreen";
import { useMatchCues } from "./match/useMatchCues";
import { audio } from "./audio/AudioService";
import { PilotReaction } from "./match/PilotReaction";
import { worlds } from "./design-system/themes";
import { planetFor } from "./environments/scenes";
import { useEffect } from "react";
import "./app/core.css";
import "./match/match.css";

const root = createRoot(document.getElementById("root"));
let sequence = 0;

function render(scene) {
  root.render(
    <GuestLanguageProvider key={++sequence}>{scene}</GuestLanguageProvider>,
  );
}

function question(duration, stage = "active") {
  const clock = { epoch: Date.now(), measuredAt: performance.now() };
  const session = {
    link: "live",
    choose: (id) => window.probe.answers.push(id),
    refresh() {
      window.probe.expiry.push(performance.now() - clock.measuredAt);
    },
  };
  const round = {
    id: "isolated",
    phase: stage === "resolved" ? "RESOLVED" : "QUESTION_ACTIVE",
    deadlineAt: new Date(clock.epoch + duration).toISOString(),
    submitted: stage !== "active",
    myOptionId: stage === "active" ? null : "3",
    resolution:
      stage === "resolved"
        ? {
            correctOptionId: "3",
            outcome: "CORRECT",
            explanation: "Merkur ist der innerste Planet.",
            language: "de",
          }
        : null,
    question: {
      difficulty: "EASY",
      type: "MULTIPLE_CHOICE",
      text: "Welcher Planet ist der Sonne am nächsten?",
      options: ["Erde", "Mars", "Merkur", "Venus"].map((text, i) => ({
        text,
        id: String(i + 1),
      })),
    },
  };
  window.probe = { answers: [], expiry: [] };
  render(
    <div className="match-shell">
      <main className="match-content">
        <QuestionScreen
          round={round}
          session={session}
          shortcuts
          online
          clock={clock}
          duration={duration}
        />
      </main>
    </div>,
  );
}

const participants = ["A", "B", "A", "B"].map((team, i) => ({
  id: "qa-" + i,
  name: "Pilot " + (i + 1),
  phase: "READY",
  avatar: "weltraum",
  total: [80, 65, 40, 20][i],
  team,
}));
const presentation = {
  mode: "RANKED",
  ownParticipantId: participants[0].id,
  teamSize: 2,
  participants,
};

function teams(behavior, answered = false) {
  const roster = participants.map((p, i) =>
    behavior && i === 1
      ? { ...p, bot: { difficulty: "ROOKIE", behavior, answered } }
      : p,
  );
  render(
    <Participants
      snapshot={{
        presentation: { ...presentation, participants: roster },
        round: behavior ? { phase: "QUESTION_ACTIVE" } : undefined,
      }}
    />,
  );
}

function invitation() {
  const host = participants[0];
  render(
    <MemoryRouter>
      <AuthProvider>
        <Room
          mode="unranked"
          title="Test"
          own={host.id}
          capacity={2}
          seats={[{ ...host, active: true, host: true, state: "Bereit" }]}
          invite={{ id: "test-room", account: "test-account", kind: "match" }}
        />
      </AuthProvider>
    </MemoryRouter>,
  );
}

function result(outcome = "WON") {
  const standings = participants.map(({ id, team, total }) => ({
    participantId: id,
    total,
    outcome:
      team === "A"
        ? outcome
        : outcome === "LOST"
          ? "WON"
          : outcome === "DRAW"
            ? "DRAW"
            : "LOST",
  }));
  const result = {
    ratingBefore: 1000,
    ratingAfter: 1012,
    ratingDelta: 12,
    coins: 10,
    own: { correct: 4, incorrect: 1, timeout: 0 },
    scoring: { own: standings[0], standings },
  };
  render(
    <MemoryRouter>
      <AuthProvider>
        <MatchCompletion
          snapshot={{ phase: "COMPLETED", presentation }}
          result={result}
        />
        <AnswerReview
          account="test-account"
          matchId="test"
          entries={[
            {
              number: 1,
              language: "de",
              outcome: "CORRECT",
              selected: "20",
              solution: "20",
              question: "8 + 3 × 4",
              explanation: "Summe: 8 + 3 × 4 = 20.",
              revision: 1,
              ticket: null,
            },
          ]}
          total={1}
        />
      </AuthProvider>
    </MemoryRouter>,
  );
}

function motifs() {
  render(
    <>
      <PilotReaction mood="start" />
      <PilotReaction mood="record" />
    </>,
  );
}

function CueProbe({ snapshot, connected, enabled, ack, done }) {
  useMatchCues(snapshot, enabled, connected, ack);
  useEffect(() => done(window.cues.slice()), [done]);
  return null;
}

function signal({
  version,
  phase = "ACTIVE",
  id = "1",
  submitted = false,
  resolved = false,
  connected = true,
  enabled = true,
  ack,
}) {
  if (!window.cues) {
    window.cues = [];
    audio.play = async (cue) => {
      window.cues.push(cue);
      return true;
    };
  }
  const snapshot = {
    version,
    phase,
    presentation: {},
    round: {
      id,
      phase: resolved ? "RESOLVED" : "QUESTION_ACTIVE",
      submitted,
      resolution: resolved ? { outcome: "CORRECT" } : null,
    },
  };
  return new Promise((done) =>
    root.render(<CueProbe {...{ snapshot, connected, enabled, ack, done }} />),
  );
}

function themes() {
  return Object.entries(worlds).map(([slug, theme]) => ({
    slug,
    icon: theme.icon.displayName,
    accent: theme.accent,
    planet: planetFor("/universe/" + slug),
  }));
}

await initialLanguageReady;
window.scenes = { question, teams, invitation, result, motifs, signal, themes };
