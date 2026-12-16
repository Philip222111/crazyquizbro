import { playMode } from "../app/playMode";

// Coordinates refer to the 1672 × 941 illustrations, before viewport cropping.
type Effect =
  "drift" | "turn" | "beam" | "glow" | "mist" | "water" | "scan" | "ring";
type Box = readonly [x: number, y: number, width: number, height: number];
export type Layer = {
  effect: Effect;
  box: Box;
  seconds: number;
  strength?: number;
  color?: string;
  dx?: number;
  dy?: number;
  tilt?: number;
};

const warm = "#ffb281";
const ice = "#83efff";
const violet = "#ccacff";
const gold = "#ffd68c";
const light = (
  box: Box,
  seconds: number,
  strength: number,
  color?: string,
): Layer => ({ effect: "glow", box, seconds, strength, color });
const drift = (box: Box, seconds: number, dx: number, dy: number): Layer => ({
  effect: "drift",
  box,
  seconds,
  dx,
  dy,
});
const beam = (
  box: Box,
  seconds: number,
  tilt: number,
  strength = 0.18,
): Layer => ({ effect: "beam", box, seconds, tilt, strength });
const mist = (box: Box, seconds: number, color: string): Layer => ({
  effect: "mist",
  box,
  seconds,
  color,
  strength: 0.21,
});
const water = (box: Box, tilt: number): Layer => ({
  effect: "water",
  box,
  tilt,
  seconds: 3.6,
  strength: 0.25,
});
const scan = (box: Box, seconds: number, color?: string): Layer => ({
  effect: "scan",
  box,
  seconds,
  color,
  strength: 0.32,
});
const ring = (box: Box, seconds: number): Layer => ({
  effect: "ring",
  box,
  seconds,
  strength: 0.72,
});

type Scene = {
  focus: number;
  tint: string;
  shade: number;
  fade: number;
  particles: number;
  field: Box;
  layers: Layer[];
  pan?: number;
};
export const scenes = {
  home: {
    focus: 78,
    tint: "#e2d9ff",
    shade: 0.19,
    fade: 1050,
    particles: 13,
    field: [470, 0, 1170, 340],
    pan: 46,
    layers: [
      drift([580, 239, 554, 130], 40, 13, -1),
      drift([1437, 155, 229, 150], 28, -9, 3),
      drift([978, 80, 194, 232], 26, 16, -21),
      light([1035, 120, 100, 100], 6, 0.21, warm),
      water([715, 158, 18, 174], 0),
      water([740, 163, 9, 148], 0),
      water([1210, 446, 56, 51], 18),
      water([1449, 469, 51, 79], 11),
      mist([650, 464, 707, 105], 36, "#b9ceff"),
      mist([1081, 552, 565, 142], 29, violet),
      light([1215, 306, 307, 52], 9, 0.19, warm),
      light([1065, 554, 388, 55], 13, 0.17, warm),
    ],
  },
  ranked: {
    focus: 50,
    tint: gold,
    shade: 0.19,
    fade: 1150,
    particles: 32,
    field: [592, 60, 480, 565],
    layers: [
      beam([430, 20, 535, 620], 19, -11, 0.19),
      beam([697, 20, 532, 609], 23, 12, 0.18),
      beam([698, 0, 271, 617], 16, 3, 0.14),
      light([742, 416, 192, 231], 7.8, 0.31),
      mist([78, 616, 665, 136], 25, "#ffcdab"),
      mist([912, 636, 660, 134], 31, "#ebbeff"),
      light([700, 678, 274, 245], 11, 0.22),
      light([347, 663, 1002, 72], 9, 0.19),
    ],
  },
  worlds: {
    focus: 54,
    tint: "#ceceff",
    shade: 0.32,
    fade: 1150,
    particles: 20,
    field: [15, 0, 1640, 491],
    pan: 58,
    layers: [
      drift([249, 24, 405, 367], 41, 2, 4),
      drift([650, 1, 526, 484], 56, -3, -4),
      drift([1117, 33, 359, 329], 46, 2, -3),
      drift([1358, 146, 314, 282], 32, -2, 3),
      drift([0, 66, 410, 534], 36, 4, -1),
      drift([1214, 294, 458, 432], 35, -3, 2),
      light([685, 69, 307, 232], 8, 0.21),
      light([761, 510, 176, 134], 10, 0.32, ice),
      mist([198, 596, 645, 151], 37, violet),
      water([515, 588, 35, 78], -6),
      water([1482, 551, 41, 74], 5),
    ],
  },
  pyramid: {
    focus: 50,
    tint: gold,
    shade: 0.2,
    fade: 1000,
    particles: 28,
    field: [161, 551, 1375, 216],
    layers: [
      light([816, -70, 41, 268], 5.8, 0.65),
      light([748, 42, 177, 175], 8, 0.38),
      light([346, 348, 122, 259], 9, 0.36),
      light([1200, 349, 135, 265], 11, 0.33),
      light([765, 292, 141, 140], 7, 0.23),
      light([771, 437, 131, 162], 8, 0.4),
      mist([35, 595, 527, 166], 27, warm),
      mist([1053, 594, 596, 181], 22, warm),
      light([598, 698, 470, 142], 12, 0.21),
    ],
  },
  training: {
    focus: 72,
    tint: ice,
    shade: 0.21,
    fade: 880,
    particles: 14,
    field: [978, 87, 394, 600],
    layers: [
      drift([977, 224, 196, 219], 30, 12, -15),
      drift([1182, 380, 67, 90], 31, 2, 3),
      scan([596, 400, 115, 125], 8),
      scan([742, 425, 89, 101], 6),
      scan([854, 450, 69, 76], 9),
      scan([1489, 307, 155, 164], 11),
      light([939, 4, 437, 146], 10, 0.21),
      ring([897, 626, 520, 108], 21),
      light([880, 599, 550, 176], 7, 0.18),
      light([1386, 479, 90, 66], 6, 0.3),
    ],
  },
  unranked: {
    focus: 50,
    tint: ice,
    shade: 0.22,
    fade: 920,
    particles: 14,
    field: [507, 80, 662, 384],
    layers: [
      beam([427, 65, 450, 515], 22, -9),
      beam([793, 65, 453, 515], 20, 10),
      light([648, 310, 162, 121], 7, 0.32),
      light([864, 310, 156, 121], 8, 0.34, warm),
      scan([651, 318, 363, 102], 13, violet),
      ring([548, 564, 578, 107], 24),
      light([15, 390, 457, 89], 6, 0.34, violet),
      light([380, 418, 700, 95], 7, 0.24),
      light([1109, 401, 550, 96], 5.5, 0.26, violet),
      light([130, 542, 118, 42], 8, 0.34),
    ],
  },
  leaderboard: {
    focus: 50,
    tint: gold,
    shade: 0.24,
    fade: 1100,
    particles: 19,
    field: [518, 82, 615, 412],
    layers: [
      beam([568, 36, 536, 414], 23, 5, 0.15),
      ring([728, 169, 220, 52], 18),
      drift([653, 140, 369, 262], 14, 0, -5),
      drift([583, 305, 133, 133], 11, 0, -3),
      drift([968, 301, 133, 136], 13, 0, -3),
      scan([737, 218, 202, 145], 11),
      light([565, 319, 176, 135], 8, 0.32, ice),
      light([946, 320, 178, 132], 10, 0.3, warm),
      light([654, 395, 358, 152], 9, 0.28),
    ],
  },
  friends: {
    focus: 62,
    tint: violet,
    shade: 0.26,
    fade: 1100,
    particles: 12,
    field: [676, 164, 762, 238],
    layers: [
      drift([553, 245, 172, 71], 32, 16, -4),
      drift([1112, 253, 274, 91], 29, -18, 4),
      { effect: "turn", box: [702, 103, 580, 274], seconds: 54, tilt: 2.5 },
      light([891, 178, 213, 122], 16, 0.24, warm),
      scan([1262, 383, 120, 86], 10, ice),
      scan([1391, 412, 112, 71], 8),
      light([746, 479, 344, 85], 11, 0.22, warm),
    ],
  },
  shop: {
    focus: 27,
    tint: violet,
    shade: 0.24,
    fade: 950,
    particles: 14,
    field: [152, 211, 1368, 393],
    layers: [
      drift([150, 307, 297, 231], 12, 0, -6),
      drift([1385, 340, 256, 231], 15, 0, -6),
      drift([1343, 216, 160, 169], 13, 0, 4),
      scan([206, 331, 207, 215], 10),
      scan([1424, 391, 182, 162], 9, gold),
      scan([35, 233, 141, 221], 11),
      light([122, 492, 365, 133], 8, 0.31),
      light([1341, 508, 322, 120], 10, 0.37, warm),
      light([481, 6, 655, 155], 14, 0.15),
    ],
  },
  profile: {
    focus: 69,
    tint: ice,
    shade: 0.29,
    fade: 1100,
    particles: 11,
    field: [513, 163, 647, 219],
    layers: [
      drift([419, 218, 241, 176], 41, 5, -2),
      drift([805, 205, 89, 91], 36, 1, 3),
      scan([1303, 369, 203, 80], 11),
      light([1269, 344, 265, 124], 9, 0.25, violet),
      light([1177, 345, 158, 158], 12, 0.21, warm),
      light([618, 364, 517, 84], 17, 0.24),
      light([1257, 500, 388, 84], 15, 0.21, warm),
    ],
  },
} satisfies Record<string, Scene>;

export type SceneId = keyof typeof scenes;
export function sceneFor(
  pathname: string,
  search: string,
  guestTraining: boolean,
): SceneId {
  const [, page] = pathname.toLowerCase().split("/");
  switch (page) {
    case "play":
      return playMode(new URLSearchParams(search), guestTraining) ?? "home";
    case "universe":
      return "worlds";
    case "training":
      return "training";
    case "leaderboards":
      return "leaderboard";
    case "friends":
      return "friends";
    case "shop":
      return "shop";
    case "settings":
    case "profile":
    case "login":
    case "register":
    case "forgot-password":
    case "reset-password":
    case "verify-email":
      return "profile";
    default:
      return "home";
  }
}
const planets: Record<string, [number, number]> = {
  geografie: [10, 37],
  geschichte: [26, 22],
  wissenschaft: [54, 26],
  kunst: [77, 21],
  sport: [91, 30],
  natur: [87, 58],
  technologie: [53, 26],
  medizin: [53, 26],
  mathematik: [53, 26],
  weltraum: [52, 22],
  musik: [76, 20],
  literatur: [76, 20],
  gaming: [91, 31],
  psychologie: [54, 26],
  politik: [26, 22],
  wirtschaft: [26, 22],
  sprachen: [77, 21],
  film: [77, 21],
  essen: [87, 58],
  logik: [54, 26],
  aktualitaet: [10, 37],
  handwerk: [77, 21],
  kuriositaeten: [87, 58],
  mystery: [26, 22],
};
export function planetFor(path: string) {
  const slug = path.split("/")[2]?.split("-")[0];
  return slug && Object.hasOwn(planets, slug) ? planets[slug] : undefined;
}
export function getScene(id: SceneId): Scene {
  return scenes[id];
}
