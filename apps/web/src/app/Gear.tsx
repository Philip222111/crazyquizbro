import {
  Star,
  Zap,
  Moon,
  Rocket,
  Crown,
  Heart,
  Flame,
  Diamond,
  Clover,
  Sun,
  Ghost,
} from "lucide-react";
import { selectedVariant, type Outfit } from "@mindclash/shared/game";
import type { CSSProperties } from "react";

const paint = [
  "",
  "#f34634",
  "#ff933d",
  "#ffdb42",
  "#b9f933",
  "#2ed888",
  "#78ffdd",
  "#00c0c8",
  "#91e6ff",
  "#469cff",
  "#4254f7",
  "#9868ff",
  "#cf65fc",
  "#ff67b6",
  "#ff95a1",
  "#cd0a51",
  "#c06d46",
  "#535971",
  "#e3f6ff",
  "#f2cd9e",
];
const shells = [
  "#e6f4ff",
  "#343751",
  "#757c9d",
  "#93dbff",
  "#6ab794",
  "#5881ce",
  "#c7aaff",
  "#ffdf9e",
  "#ffadcd",
  "#b1b9cc",
  "#fffff6",
  "#c43d65",
];
const glass = [
  "#4777bf",
  "#f9674f",
  "#14d4aa",
  "#0786e8",
  "#bce600",
  "#af64ff",
  "#ff3a29",
  "#66637a",
  "#fa48a8",
  "#37ddff",
  "#d259ea",
  "#f5b32a",
];
export function colors(outfit: Outfit): CSSProperties {
  const hue = paint[selectedVariant(outfit, "paint")];
  return {
    ...(hue
      ? {
          "--suit": hue,
          "--bright": "color-mix(in srgb, " + hue + " 48%, white)",
          "--shade": "color-mix(in srgb, " + hue + " 52%, #291143)",
        }
      : {}),
    "--armor": shells[selectedVariant(outfit, "shell")],
    "--lens": glass[selectedVariant(outfit, "visor")],
  } as CSSProperties;
}
export function Headgear({ n }: { n: number }) {
  const bright = "var(--bright)";
  const styles = [
    null,
    <path
      fill="#ffca4c"
      d="M-39 22L-52 -19 -20 -4 0 -30 21 -4 52 -19 39 22Q0 12 -39 22Z"
    />,
    <ellipse cy="-8" rx="49" ry="10" stroke="#ffef8c" strokeWidth="7" />,
    <g>
      <path strokeWidth="7" d="M37 20L53 -21" />
      <circle fill="#fc588e" cx="53" cy="-22" r="10" />
    </g>,
    <path
      fill="#ffbe6d"
      d="M-69 56L-89 -17 -27 18 -39 30 -65 13 -55 46ZM69 56L89 -17 27 18 39 30 65 13 55 46Z"
    />,
    <path
      fill="#ffeece"
      d="M-55 46Q-103 41 -98 -21Q-72 19 -39 18ZM55 46Q103 41 98 -21Q72 19 39 18Z"
    />,
    <g fill="#ffb3de">
      <ellipse cx="-23" cy="-6" rx="12" ry="34" transform="rotate(-21)" />
      <ellipse cx="23" cy="-6" rx="12" ry="34" transform="rotate(21)" />
    </g>,
    <path fill={bright} d="M-70 52L-75 -13 -17 17ZM70 52L75 -13 17 17Z" />,
    <path
      fill="var(--suit)"
      d="M-39 19L-49 -15 -22 -8 -18 -31 5 -15 27 -27 24 -7 44 -14 34 18Z"
    />,
    <path fill="#fe8bf1" d="M-47 34L-2 -24 43 34 0 19Z" />,
    <ellipse
      cy="16"
      rx="96"
      ry="15"
      stroke={bright}
      strokeWidth="7"
      transform="rotate(-14)"
    />,
    <g fill="#535d94">
      <path strokeWidth="9" d="M-83 75Q-78 -7 1 -6Q80 -6 83 75" />
      <rect x="-92" y="60" width="21" height="57" rx="9" />
      <rect x="71" y="60" width="21" height="57" rx="9" />
      <path stroke={bright} d="M83 110Q88 143 45 144" />
    </g>,
  ];
  return styles[n] ?? null;
}
const wings = [
  "",
  "M42 195L75 87 97 100 108 213 95 248 72 220Z",
  "M30 217Q44 99 148 55L135 205Q115 139 103 219Q94 181 41 222Z",
  "M45 157L146 68Q153 95 115 124L148 108Q139 146 105 156L134 154Q119 190 54 203Z",
  "M55 177L164 52 128 135 157 119 92 199Z",
  "M48 169Q149 21 147 94Q144 147 103 163Q166 196 113 230L60 200Z",
  "M28 165L121 53 98 150 141 125 101 191 129 228 52 207Z",
  "M45 179L119 70 138 66 137 91 69 191 96 203 87 219 25 173Z",
  "M44 174L103 70 149 110 122 117 154 191 121 157 129 204 94 161 76 213Z",
  "M43 104L137 64 109 162 136 228 45 211 106 202 85 163 104 96Z",
];
export function Wings({ n }: { n: number }) {
  if (!n) return null;
  return [-1, 1].map((x) => (
    <g key={x} transform={"scale(" + x + " 1)"}>
      <path
        fill={
          [
            "",
            "",
            "#504980",
            "#e9fbff",
            "#ff9c51",
            "#fc86de",
            "#65fff5",
            "#cedfff",
            "#e74475",
            "#ffde66",
          ][n] || "var(--suit)"
        }
        d={wings[n]}
      />
      {n === 1 ? (
        <path fill="#8bf8ff" d="M83 208L99 266 104 208Z" />
      ) : (
        <path stroke="var(--bright)" strokeWidth="5" d="M72 156L110 114" />
      )}
    </g>
  ));
}
const faces = [
  "M-28 83V99M15 83V99",
  "M-37 81H-21V100H-37ZM7 81H23V100H7Z",
  "M-27 103C-58 85 -39 72 -27 84C-15 72 0 85 -27 103M16 103C-10 85 4 72 16 84C28 72 44 85 16 103",
  "M-39 94Q-28 103 -17 94M4 94Q15 103 26 94",
  "M-27 74V105M-41 90H-13M16 74V105M2 90H30",
  "M-40 83L-17 94M3 94L26 83",
  "M-28 82V99M5 92H26",
  "M-40 95Q-27 70 -14 95M4 95Q17 70 30 95",
  "M-47 91H35",
  "M-39 81L-19 101M-19 81L-39 101M5 81L25 101M25 81L5 101",
];
export function Eyes({ n }: { n: number }) {
  return (
    <path
      d={faces[n]}
      stroke={n === 2 ? "#ff81be" : n === 8 ? "#ff6346" : "#99ffff"}
      strokeWidth={n === 2 ? 5 : n === 0 ? 10 : 7}
      fill={n === 2 ? "#ff81be" : "none"}
    />
  );
}
export function Badge({ n }: { n: number }) {
  const Icon = [
    Star,
    Zap,
    Moon,
    Rocket,
    Crown,
    Heart,
    Flame,
    Diamond,
    Clover,
    Sun,
    Ghost,
  ][n - 1];
  return Icon ? (
    <Icon x="-14" y="169" size={28} color="var(--bright)" strokeWidth={2.3} />
  ) : (
    <>
      <path stroke="#88fff9" strokeWidth="6" d="M-16 177H6M-16 188H-5" />
      <circle cx="14" cy="187" r="5" stroke="none" fill="var(--bright)" />
    </>
  );
}
export function Buddy({ n }: { n: number }) {
  if (!n) return null;
  const hue = paint[2 * n];
  return (
    <g transform="translate(-116 240)">
      <g className="buddy" fill={hue}>
        {n % 3 === 1 ? (
          <path d="M-30 0L-48 -18 -44 3 -26 15M30 0L48 -18 44 3 26 15" />
        ) : n % 3 === 2 ? (
          <path d="M-28 0L-28 -43 0 -16 28 -43 28 0Z" />
        ) : (
          <>
            <path d="M0 -22V-39" />
            <circle r="7" cy="-43" />
          </>
        )}
        <path fill="#a4fcff" d="M-9 19L0 44 9 19Z" />
        <rect
          x="-31"
          y="-24"
          width="62"
          height="51"
          rx={n < 4 ? 24 : n < 7 ? 10 : 18}
        />
        <rect x="-24" y="-15" width="48" height="29" rx="12" fill="#121735" />
        <g transform="translate(2 -32) scale(.35)" strokeLinecap="round">
          <Eyes n={n} />
        </g>
        {n > 6 && (
          <ellipse cy="-34" rx="28" ry="5" stroke="#fff49e" fill="none" />
        )}
      </g>
    </g>
  );
}
export function Aura({ n }: { n: number }) {
  if (!n) return null;
  const tint = paint[n * 2];
  return (
    <g stroke={tint} transform="translate(0 153)" className="suit-aura">
      <circle
        r="134"
        strokeWidth={n + 1}
        strokeDasharray={n % 2 ? "9 7" : "50 14"}
      />
      {Array.from({ length: 6 + n * 2 }, (_, i) => (
        <path
          key={i}
          transform={"rotate(" + (360 * i) / (6 + n * 2) + ")"}
          fill={tint}
          stroke="none"
          d={
            [
              "M-6 -141L0 -165 6 -141Z",
              "M-5 -145L0 -153 5 -145 0 -137Z",
              "M-10 -140L5 -161 0 -149 9 -150 -9 -122 -3 -139Z",
            ][n % 3]
          }
        />
      ))}
    </g>
  );
}
