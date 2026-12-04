import { Dashboard } from "../dashboard/DashboardPage";
import type { DashboardData } from "../dashboard/contracts";

const previewData: DashboardData = {
  visitor: {
    kind: "returning",
    player: {
      name: "Nova Pilot",
      level: 14,
      xpPercent: 64,
      rank: "Gold",
      rankPoints: 840,
      mastery: [{ name: "Astronomie", percent: 72 }],
      wins: 18,
      streak: 3,
      recentMode: "duel",
    },
  },
  challenges: {
    state: "ready",
    items: [
      {
        id: "science",
        title: "Wissenschaft im Visier",
        description: "Beantworte zehn Wissenschaftsfragen richtig.",
        category: "Naturwissenschaften",
        difficulty: "MEDIUM",
        target: 10,
        progress: 4,
        reward: "120 Beispiel-XP",
        endsAt: "2026-12-05T19:00:00+01:00",
        availability: "AVAILABLE",
        completed: false,
      },
    ],
  },
  matches: {
    state: "ready",
    items: [
      {
        id: "duel",
        mode: "Ranked Duel",
        opponent: "Beispielgegner Orbit",
        playedAt: "2026-12-02T19:00:00+01:00",
        durationSeconds: 365,
        result: "Sieg",
        score: [12, 8],
        rankDelta: 18,
      },
    ],
  },
  friends: {
    state: "ready",
    items: [
      { id: "orbit", name: "Orbit", presence: "online", pending: "Einladung" },
      { id: "ada", name: "Ada Prime", presence: "offline" },
    ],
  },
  knowledge: {
    state: "ready",
    items: [
      {
        category: "Astronomie",
        accuracy: 82,
        averageAnswerMs: 2900,
        change: 5,
        specialization: "Sonnensystem",
      },
      {
        category: "Geschichte",
        accuracy: 48,
        averageAnswerMs: 4600,
        change: -2,
      },
    ],
  },
  training: {
    state: "ready",
    items: [
      {
        id: "history",
        name: "Geschichte vertiefen",
        description: "Übungsbereich zu historischen Epochen.",
      },
    ],
  },
  events: {
    state: "ready",
    items: [
      {
        id: "space",
        title: "Weltraum-Herausforderung",
        description: "Fragen zu Sternen, Planeten und Raumfahrt.",
        world: "Astronomie",
        startsAt: "2026-12-06T19:00:00+01:00",
        endsAt: "2026-12-13T19:00:00+01:00",
        reward: "Beispielabzeichen",
        status: "Angekündigt",
        availability: "PLANNED",
      },
    ],
  },
};

export default function DashboardPreview() {
  return <Dashboard data={previewData} preview />;
}
