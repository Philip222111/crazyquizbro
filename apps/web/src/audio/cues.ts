type Channel = "ui" | "effects";
type Tone = readonly [frequency: number, at: number, length: number];
type Cue = { channel: Channel; tones: readonly Tone[] };

export const cues = {
  button: { channel: "ui", tones: [[520, 0, 0.045]] },
  menuOpen: {
    channel: "ui",
    tones: [
      [390, 0, 0.06],
      [610, 0.04, 0.075],
    ],
  },
  menuClose: {
    channel: "ui",
    tones: [
      [560, 0, 0.06],
      [390, 0.035, 0.065],
    ],
  },
  confirm: {
    channel: "ui",
    tones: [
      [523, 0, 0.075],
      [784, 0.06, 0.12],
    ],
  },
  notice: {
    channel: "ui",
    tones: [
      [587, 0, 0.09],
      [698, 0.07, 0.13],
    ],
  },
  success: {
    channel: "ui",
    tones: [
      [440, 0, 0.09],
      [660, 0.07, 0.16],
    ],
  },
  error: {
    channel: "ui",
    tones: [
      [293, 0, 0.12],
      [220, 0.085, 0.14],
    ],
  },
  planet: {
    channel: "ui",
    tones: [
      [392, 0, 0.08],
      [523, 0.028, 0.13],
      [784, 0.065, 0.11],
    ],
  },
  favoriteAdd: {
    channel: "ui",
    tones: [
      [620, 0, 0.08],
      [930, 0.048, 0.13],
    ],
  },
  favoriteRemove: {
    channel: "ui",
    tones: [
      [587, 0, 0.06],
      [392, 0.04, 0.07],
    ],
  },
  loadout: {
    channel: "ui",
    tones: [
      [349, 0, 0.065],
      [523, 0.045, 0.095],
    ],
  },
  roulette: {
    channel: "ui",
    tones: [
      [330, 0, 0.055],
      [440, 0.052, 0.055],
      [554, 0.105, 0.07],
      [880, 0.16, 0.14],
    ],
  },
  matchFound: {
    channel: "effects",
    tones: [
      [330, 0, 0.15],
      [495, 0.08, 0.19],
    ],
  },
  countdown: { channel: "effects", tones: [[440, 0, 0.09]] },
  roundStart: {
    channel: "effects",
    tones: [
      [392, 0, 0.11],
      [587, 0.08, 0.14],
    ],
  },
  connectionLost: {
    channel: "effects",
    tones: [
      [392, 0, 0.08],
      [196, 0.12, 0.14],
    ],
  },
  answerSelected: { channel: "effects", tones: [[466, 0, 0.065]] },
  answerLocked: {
    channel: "effects",
    tones: [
      [440, 0, 0.075],
      [549, 0.07, 0.1],
    ],
  },
  correct: {
    channel: "effects",
    tones: [
      [523, 0, 0.13],
      [659, 0.06, 0.14],
      [784, 0.12, 0.17],
    ],
  },
  incorrect: {
    channel: "effects",
    tones: [
      [330, 0, 0.13],
      [245, 0.09, 0.17],
    ],
  },
  timeWarning: {
    channel: "effects",
    tones: [
      [385, 0, 0.055],
      [385, 0.12, 0.06],
    ],
  },
  timerExpired: {
    channel: "effects",
    tones: [
      [295, 0, 0.16],
      [196, 0.1, 0.15],
    ],
  },
  roundEnd: {
    channel: "effects",
    tones: [
      [440, 0, 0.122],
      [330, 0.1, 0.13],
    ],
  },
  matchEnd: {
    channel: "effects",
    tones: [
      [349, 0, 0.12],
      [440, 0.06, 0.17],
    ],
  },
  points: {
    channel: "effects",
    tones: [
      [510, 0, 0.06],
      [760, 0.048, 0.12],
    ],
  },
  streak: {
    channel: "effects",
    tones: [
      [392, 0, 0.11],
      [523, 0.07, 0.12],
      [659, 0.14, 0.17],
    ],
  },
  powerUp: {
    channel: "effects",
    tones: [
      [280, 0, 0.13],
      [560, 0.06, 0.2],
    ],
  },
  victory: {
    channel: "effects",
    tones: [
      [392, 0, 0.15],
      [523, 0.085, 0.17],
      [659, 0.17, 0.18],
      [784, 0.25, 0.23],
    ],
  },
  defeat: {
    channel: "effects",
    tones: [
      [440, 0, 0.12],
      [350, 0.095, 0.16],
      [262, 0.18, 0.23],
    ],
  },
  draw: {
    channel: "effects",
    tones: [
      [392, 0, 0.13],
      [494, 0.09, 0.17],
    ],
  },
  xp: {
    channel: "effects",
    tones: [
      [622, 0, 0.1],
      [830, 0.055, 0.12],
    ],
  },
  levelUp: {
    channel: "effects",
    tones: [
      [440, 0, 0.16],
      [554, 0.09, 0.15],
      [880, 0.19, 0.22],
    ],
  },
  rankUp: {
    channel: "effects",
    tones: [
      [392, 0, 0.19],
      [587, 0.095, 0.18],
      [784, 0.195, 0.26],
    ],
  },
  achievement: {
    channel: "effects",
    tones: [
      [523, 0, 0.14],
      [659, 0.07, 0.19],
      [1047, 0.16, 0.25],
    ],
  },
  mastery: {
    channel: "effects",
    tones: [
      [466, 0, 0.13],
      [698, 0.095, 0.2],
      [932, 0.2, 0.24],
    ],
  },
} as const satisfies Record<string, Cue>;

export type AudioCue = keyof typeof cues;
