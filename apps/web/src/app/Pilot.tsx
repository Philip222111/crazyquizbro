import { useId } from "react";
import {
  type Outfit,
  type Slot,
  selectedVariant,
} from "@mindclash/shared/game";
import { Aura, Badge, Buddy, Headgear, Wings, Eyes, colors } from "./Gear";
const crop: Partial<Record<Slot, string>> = {
  helmet: "-104 -46 208 202",
  visor: "-90 3 175 165",
  eyes: "-81 15 157 150",
  badge: "-72 119 144 127",
  pet: "-171 181 112 111",
  back: "-170 25 340 246",
};
// Original vector suit. The body and helmet articulate independently of the launch pad.
export function Pilot({
  suit,
  outfit = {},
  focus,
  greeting = false,
}: {
  suit: number;
  outfit?: Outfit;
  focus?: Slot;
  greeting?: boolean;
}) {
  const uid = useId();
  const item = (slot: Slot) => selectedVariant(outfit, slot);
  const extra = item("helmet") || item("pet") || item("back") || item("aura");
  // Mirror the whole chain so each pair of joints shares its local pivots.
  const limb = (part: "arm" | "leg", side: "left" | "right") => {
    const joint = part === "arm" ? "elbow" : "knee";
    return (
      <g
        className={"pilot-" + side}
        transform={side === "left" ? "scale(-1 1)" : undefined}
      >
        <g className={"pilot-" + part}>
          <use href={"#" + uid + part} />
          <use className={"pilot-" + joint} href={"#" + uid + joint} />
        </g>
      </g>
    );
  };
  return (
    <svg
      viewBox={
        (focus && crop[focus]) ??
        (extra ? "-174 -51 348 408" : "-146 -8 292 368")
      }
      preserveAspectRatio={focus ? "xMidYMid meet" : "xMidYMax meet"}
      style={colors(outfit)}
      className="pilot"
      aria-hidden="true"
      fill="none"
      stroke="#111439"
      strokeLinejoin="round"
      strokeWidth="4"
    >
      <defs>
        <radialGradient id={uid + "shell"} cx=".34" cy=".2" r=".82">
          <stop stopColor="#fff" />
          <stop offset=".48" stopColor="var(--armor)" />
          <stop
            offset=".73"
            stopColor="color-mix(in srgb,var(--armor) 72%,#5660aa)"
          />
          <stop
            offset=".94"
            stopColor="color-mix(in srgb,var(--armor) 45%,#212452)"
          />
          <stop offset="1" stopColor="#8bcfff" />
        </radialGradient>
        <linearGradient id={uid + "trim"} x2=".25" y2="1">
          <stop stopColor="var(--bright)" />
          <stop offset=".55" stopColor="var(--suit)" />
          <stop offset="1" stopColor="var(--shade)" />
        </linearGradient>
        <linearGradient id={uid + "glass"} x2=".32" y2="1">
          <stop stopColor="#75fbff" />
          <stop offset=".12" stopColor="var(--lens)" />
          <stop
            offset=".32"
            stopColor="color-mix(in srgb,var(--lens) 39%,#121239)"
          />
          <stop offset=".63" stopColor="#090d29" />
          <stop
            offset=".9"
            stopColor="color-mix(in srgb,var(--lens) 67%,#161437)"
          />
          <stop offset="1" stopColor="var(--suit)" />
        </linearGradient>
        <g id={uid + "leg"}>
          <path fill="#323561" d="M3 221L44 216 56 281 14 291Z" />
          <path
            fill={"url(#" + uid + "shell)"}
            d="M3 226L46 220 53 250 12 261Z"
          />
        </g>
        <g id={uid + "knee"}>
          <path
            fill={"url(#" + uid + "trim)"}
            d="M10 270L55 262 60 301 17 310Z"
          />
          <path fill="#303559" d="M16 299L60 294 80 315 77 332 22 332Z" />
          <path
            fill={"url(#" + uid + "shell)"}
            d="M17 302L60 298Q82 303 80 322H20Z"
          />
          <path stroke="var(--bright)" d="M32 311L52 309" />
          <path
            fill={"url(#" + uid + "shell)"}
            d="M17 257L39 254 44 275 24 282 15 274Z"
          />
        </g>
        <g id={uid + "arm"}>
          <path
            fill="#26284b"
            d="M41 149Q76 133 80 179L91 222 63 233 38 189Z"
          />
          <path
            fill={"url(#" + uid + "shell)"}
            d="M40 148Q72 131 81 162L85 178 55 190Z"
          />
          <path
            fill={"url(#" + uid + "trim)"}
            d="M63 150L77 156 80 170 60 177 55 157Z"
          />
        </g>
        <g id={uid + "elbow"}>
          <path
            fill="#353968"
            d="M65 221Q54 240 69 251L88 249 96 236 92 215Z"
          />
          <path
            fill={"url(#" + uid + "shell)"}
            d="M54 202L89 188 97 216 64 229Z"
          />
          <path stroke="var(--suit)" strokeWidth="7" d="M62 215L93 204" />
          <path
            fill={"url(#" + uid + "trim)"}
            d="M64 229Q50 244 66 245L73 233Z"
          />
        </g>
      </defs>
      <Aura n={item("aura")} />
      {limb("leg", "right")}
      {limb("leg", "left")}
      <g className="pilot-body">
        <path fill="#202549" d="M-66 190V114L-51 100H54L69 111V188Z" />
        <Wings n={item("back")} />
        {suit === 1 && !item("back") && (
          <path
            fill={"url(#" + uid + "trim)"}
            d="M-56 201L-125 131 -94 212 -49 232H49L94 212 125 131 56 201Z"
          />
        )}
        {limb("arm", "right")}
        {greeting ? (
          <g className="pilot-wave">
            <path
              fill={"url(#" + uid + "shell)"}
              d="M-40 156Q-56 132 -73 151L-87 161 -100 142 -126 161Q-100 216 -78 199L-48 179Z"
            />
            <path
              fill={"url(#" + uid + "trim)"}
              d="M-81 169 -88 181 -115 193 -125 173 -93 151Z"
            />
            <path
              fill={"url(#" + uid + "shell)"}
              d="M-128 172 -135 158 -103 138 -91 153Q-99 174 -128 172Z"
            />
            <path
              fill="#373866"
              d="M-135 153Q-154 140 -147 122L-138 116 -150 90Q-153 80 -143 78Q-135 77 -132 86L-121 110Q-108 105 -104 117Q-87 117 -95 139Q-111 164 -135 153Z"
            />
            <path
              stroke="#898acd"
              strokeWidth="5"
              strokeLinecap="round"
              d="M-141 87L-131 107M-138 132Q-129 118 -120 130M-111 119L-106 127"
            />
            <path
              stroke="#ffdc75"
              strokeWidth="6"
              strokeLinecap="round"
              d="M-137 57L-143 39M-119 63L-111 45M-156 69L-170 60"
            />
          </g>
        ) : (
          limb("arm", "left")
        )}
        <path fill="#2c325c" d="M-42 190H43L47 227 0 241 -48 224Z" />
        <path
          fill={"url(#" + uid + "shell)"}
          d="M-56 143H56L45 196 31 214H-32L-46 200Z"
        />
        <path
          fill={"url(#" + uid + "trim)"}
          d="M-53 146H54L44 171 17 183H-19L-46 170Z"
        />
        <rect x="-27" y="165" width="54" height="36" rx="8" fill="#25284f" />
        <Badge n={item("badge")} />
        <path fill={"url(#" + uid + "trim)"} d="M-44 206V223H43V206Z" />
        <rect x="-12" y="206" width="24" height="18" rx="4" fill="#d8f4ff" />
        {suit === 0 && (
          <path
            fill={"url(#" + uid + "trim)"}
            className="pilot-scarf"
            d="M39 140Q72 116 90 132T137 122L116 151 129 160Q92 173 74 152L42 159Z"
          />
        )}
        <path
          fill={"url(#" + uid + "trim)"}
          d="M-58 128Q0 151 57 126L50 151Q0 173 -53 151Z"
        />
        <g className="pilot-head">
          {suit === 2 && !item("helmet") && (
            <path
              fill={"url(#" + uid + "trim)"}
              d="M-66 72L-72 0 -12 36H12L71 0 65 72Z"
            />
          )}
          <path
            fill={"url(#" + uid + "shell)"}
            d="M-76 83Q-78 8 0 8T76 83Q76 147 0 146T-76 83Z"
          />
          <path
            fill={"url(#" + uid + "trim)"}
            d="M-21 11Q0 6 20 11L12 43H-16Z"
          />
          <rect
            x="-82"
            y="67"
            width="164"
            height="46"
            rx="14"
            fill={"url(#" + uid + "trim)"}
          />
          <path
            fill={"url(#" + uid + "glass)"}
            strokeWidth="7"
            d="M-66 84Q-67 39 -4 39T60 84Q60 130 -5 130T-66 84Z"
          />
          <path
            stroke="#aafcff"
            strokeWidth="4"
            strokeLinecap="round"
            d="M-54 68Q-46 51 -17 50M-8 50H-4"
          />
          <path
            stroke="#fff"
            opacity=".22"
            strokeWidth="8"
            d="M29 50L5 84M41 56L29 73"
          />
          <g
            className="pilot-eyes"
            stroke="#99ffff"
            strokeWidth="10"
            strokeLinecap="round"
          >
            <Eyes n={item("eyes")} />
          </g>
          <path stroke="#edfaff" strokeWidth="3" d="M-56 112Q-46 126 -19 128" />
          <path fill="#414575" d="M-15 136H12L7 143H-10Z" />
          <Headgear n={item("helmet")} />
        </g>
      </g>
      <Buddy n={item("pet")} />
    </svg>
  );
}
