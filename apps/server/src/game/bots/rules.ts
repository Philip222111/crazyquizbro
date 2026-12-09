import { z } from "zod";
import {
  botBehaviors,
  botDifficulties,
  botPersonalities,
  type BotSummary,
  type BotChoice,
} from "@mindclash/shared/training";
import { randomBytes } from "node:crypto";

const traits = [
  [
    "ATLAS",
    "Atlas",
    "Kartograf und Geschichtensammler",
    "geografie",
    "gold",
    ["geografie", "geschichte", "weltraum"],
    ["gaming", "musik"],
    "SPECIALIST",
  ],
  [
    "NOVA",
    "Nova",
    "Forscherin zwischen Labor und Sternen",
    "wissenschaft",
    "tuerkis",
    ["wissenschaft", "weltraum", "technologie"],
    ["sport", "literatur"],
    "METHODICAL",
  ],
  [
    "BYTE",
    "Byte",
    "Stratege mit Sinn für digitale Systeme",
    "technologie",
    "violett",
    ["technologie", "gaming", "logik-raetsel"],
    ["literatur", "kunst-kultur"],
    "SPECIALIST",
  ],
  [
    "ORACLE",
    "Oracle",
    "Analytiker für Muster und Motive",
    "mathematik",
    "silber",
    ["mathematik", "logik-raetsel", "psychologie"],
    ["sport", "film-serien"],
    "METHODICAL",
  ],
  [
    "ECHO",
    "Echo",
    "Kenner für Platten, Bücher und Filme",
    "musik",
    "pink",
    ["musik", "film-serien", "literatur"],
    ["mathematik", "technologie"],
    "SPECIALIST",
  ],
  [
    "TITAN",
    "Titan",
    "Wettkämpfer mit praktischem Wissen",
    "sport",
    "orange",
    ["sport", "natur-tiere", "handwerk"],
    ["politik", "sprachen"],
    "BALANCED",
  ],
  [
    "SAGE",
    "Sage",
    "Sammlerin historischer und politischer Zusammenhänge",
    "geschichte",
    "gold",
    ["geschichte", "politik", "literatur"],
    ["gaming", "technologie"],
    "METHODICAL",
  ],
  [
    "PULSE",
    "Pulse",
    "Schnelle Spielerin mit Mut zum Risiko",
    "gaming",
    "blau",
    ["gaming", "aktualitaet", "sport"],
    ["geschichte", "literatur"],
    "SPEED_FOCUSED",
  ],
  [
    "FORGE",
    "Forge",
    "Problemlöser für Werkstatt und Technik",
    "handwerk",
    "orange",
    ["handwerk", "technologie", "mathematik"],
    ["musik", "film-serien"],
    "METHODICAL",
  ],
  [
    "VITAL",
    "Vital",
    "Expertin für Leben und Gesundheit",
    "medizin",
    "rot",
    ["medizin", "natur-tiere", "psychologie"],
    ["gaming", "wirtschaft"],
    "SPECIALIST",
  ],
  [
    "SPECTRE",
    "Spectre",
    "Spurensucher für ungewöhnliches Wissen",
    "mystery",
    "violett",
    ["mystery", "kuriositaeten", "geschichte"],
    ["sport", "medizin"],
    "SPEED_FOCUSED",
  ],
  [
    "NEXUS",
    "Nexus",
    "Ausgeglichener Allrounder",
    "logik-raetsel",
    "tuerkis",
    [],
    [],
    "BALANCED",
  ],
] as const;
export const botCatalog: BotSummary[] = traits.map(
  ([
    id,
    name,
    description,
    avatar,
    accent,
    strengths,
    weaknesses,
    behavior,
  ]) => ({
    id,
    name,
    description,
    avatar,
    accent,
    strengths,
    weaknesses,
    behavior,
  }),
);

const levels = {
  ROOKIE: {
    knowledge: [0.55, 0.4, 0.3, 0.25],
    low: 0.55,
    high: 0.9,
    timeout: 0.055,
  },
  CASUAL: {
    knowledge: [0.75, 0.6, 0.45, 0.3],
    low: 0.4,
    high: 0.8,
    timeout: 0.04,
  },
  COMPETITIVE: {
    knowledge: [0.9, 0.78, 0.6, 0.4],
    low: 0.25,
    high: 0.65,
    timeout: 0.027,
  },
  EXPERT: {
    knowledge: [0.97, 0.9, 0.78, 0.6],
    low: 0.15,
    high: 0.5,
    timeout: 0.016,
  },
  MINDMASTER: {
    knowledge: [0.99, 0.96, 0.9, 0.78],
    low: 0.1,
    high: 0.4,
    timeout: 0.008,
  },
} as const;
const profile = z.object({
  version: z.literal("bot/1"),
  id: z.enum(botPersonalities),
  difficulty: z.enum(botDifficulties),
  name: z.string(),
  avatar: z.string(),
  accent: z.string(),
  strengths: z.array(z.string()),
  weaknesses: z.array(z.string()),
  behavior: z.enum(botBehaviors),
  knowledge: z.array(z.number().min(0).max(1)).length(4),
  low: z.number(),
  high: z.number(),
  timeout: z.number(),
  seed: z.string().regex(/^[a-f0-9]{48}$/),
});
export type BotSpec = z.infer<typeof profile>;
export const readBotSpec = (data: unknown) => profile.parse(data);

export function assignBots(
  choices: readonly BotChoice[],
  pick: (max: number) => number,
): BotSpec[] {
  const unavailable = new Set(
    choices.flatMap(({ personality }) => (personality ? [personality] : [])),
  );
  return choices.map(({ personality, difficulty }) => {
    const available = personality
      ? botCatalog.filter((bot) => bot.id === personality)
      : botCatalog.filter((bot) => !unavailable.has(bot.id));
    const selected = available[pick(available.length)]!;
    unavailable.add(selected.id);
    return {
      ...selected,
      strengths: [...selected.strengths],
      weaknesses: [...selected.weaknesses],
      ...levels[difficulty],
      knowledge: [...levels[difficulty].knowledge],
      difficulty,
      version: "bot/1",
      seed: randomBytes(24).toString("hex"),
    };
  });
}
