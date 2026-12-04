import type { Rank } from "../components/gaming";
import type { Availability } from "../app/availability";

export type WidgetData<T> =
  | { state: "unavailable" }
  | { state: "loading" }
  | { state: "error"; retry?: () => void }
  | { state: "ready"; items: readonly T[] };

export interface DashboardPlayerSummary {
  name: string;
  avatar?: string;
  level: number;
  xpPercent: number;
  rank: Rank;
  rankPoints: number;
  mastery: readonly { name: string; percent: number }[];
  wins: number;
  streak: number;
  recentMode?: string;
}

export type DashboardVisitor =
  | { kind: "guest" }
  | { kind: "account"; username: string; displayName: string }
  | {
      kind: "new" | "returning" | "progress" | "challenge";
      player: DashboardPlayerSummary;
    };

export interface DashboardChallenge {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: "EASY" | "MEDIUM" | "HARD" | "EXPERT";
  target: number;
  progress: number;
  reward: string;
  endsAt: string;
  availability: Availability;
  completed: boolean;
}

export interface DashboardMatchSummary {
  id: string;
  mode: string;
  opponent: string;
  playedAt: string;
  durationSeconds: number;
  result: "Sieg" | "Niederlage" | "Unentschieden";
  score: readonly [number, number];
  rankDelta: number;
  reportPath?: string;
}

export interface DashboardFriendSummary {
  id: string;
  name: string;
  avatar?: string;
  presence: "online" | "offline";
  activity?: string;
  pending?: "Einladung" | "Freundesanfrage" | "Revanche-Anfrage";
  lobbyPath?: string;
}

export interface DashboardKnowledgeSummary {
  category: string;
  accuracy: number;
  averageAnswerMs: number;
  change: number;
  specialization?: string;
}

export interface DashboardEvent {
  id: string;
  title: string;
  description: string;
  world: string;
  startsAt: string;
  endsAt: string;
  reward: string;
  status: "Angekündigt" | "Läuft" | "Beendet";
  availability: Availability;
}

export interface DashboardData {
  visitor: DashboardVisitor;
  challenges: WidgetData<DashboardChallenge>;
  matches: WidgetData<DashboardMatchSummary>;
  friends: WidgetData<DashboardFriendSummary>;
  knowledge: WidgetData<DashboardKnowledgeSummary>;
  events: WidgetData<DashboardEvent>;
  training: WidgetData<{
    id: string;
    name: string;
    description: string;
    path?: string;
  }>;
}
