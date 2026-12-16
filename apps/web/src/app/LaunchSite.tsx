import { Hangar } from "./Hangar";
import { Pilot } from "./Pilot";
import type { Outfit } from "@mindclash/shared/game";

export function LaunchSite({
  suit,
  outfit,
}: {
  suit: number;
  outfit?: Outfit;
}) {
  return (
    <div aria-hidden="true" className="launch-site">
      <svg
        viewBox="0 0 800 500"
        preserveAspectRatio="xMidYMid slice"
        className="sky"
      >
        <defs>
          <linearGradient id="night" x2="0" y2="1">
            <stop stopColor="#101333" />
            <stop offset=".36" stopColor="#312785" />
            <stop offset=".63" stopColor="#8d63db" />
            <stop offset=".77" stopColor="#ffa79e" />
            <stop offset="1" stopColor="#563399" />
          </linearGradient>
          <linearGradient id="moon" x2=".3" y2="1">
            <stop stopColor="#ffd2a1" />
            <stop offset=".4" stopColor="#fd80a6" />
            <stop offset="1" stopColor="#7544ac" />
          </linearGradient>
          <linearGradient id="jet" x2="0" y2="1">
            <stop stopColor="#fff" />
            <stop offset=".3" stopColor="#f7ac86" />
            <stop offset="1" stopColor="#fb88ff" stopOpacity="0" />
          </linearGradient>
          <pattern
            id="stars"
            width="193"
            height="125"
            patternUnits="userSpaceOnUse"
          >
            <path
              stroke="#fff"
              strokeLinecap="round"
              opacity=".7"
              strokeWidth="2"
              d="M30 7h.1M99 74h.1M181 101h.1M17 61h.1M136 21h.1"
            />
            <path
              stroke="#dddfff"
              d="M42 90h1M50 36h1M161 11h1M170 54h1M112 98h1M32 31h1M76 42h1M164 80h1"
            />
          </pattern>
        </defs>
        <path fill="url(#night)" d="M0 0H800V500H0Z" />
        <path fill="url(#stars)" d="M0 0H800V315H0Z" />
        <g transform="translate(685 176) rotate(-24)">
          <ellipse
            rx="139"
            ry="24"
            stroke="#e9d5ff"
            strokeWidth="2"
            fill="none"
          />
          <circle r="76" fill="url(#moon)" />
          <path
            d="M-76 0A76 76 0 0 1 76 0"
            stroke="#ffeaca"
            strokeWidth="3"
            fill="none"
          />
          <path
            d="M-119 0A119 17 0 0 0 119 0"
            fill="none"
            stroke="#ffdfc6"
            strokeWidth="7"
          />
        </g>
        <path
          fill="#7054a3"
          d="M0 336L355 257 462 337 564 270 648 315 723 265 800 305V500H0Z"
        />
      </svg>
      <svg viewBox="-50 0 100 250" className="lobby-rocket">
        <path
          className="exhaust"
          fill="url(#jet)"
          d="M-10 78L-19 250 0 221 20 250 10 78Z"
        />
        <path fill="white" d="M-6 80L0 125 6 80Z" />
        <g stroke="#20134a" strokeWidth="3" strokeLinejoin="round">
          <path
            fill="var(--suit)"
            d="M-11 48Q-36 57 -28 89L-6 70H6L28 89Q36 57 11 48Z"
          />
          <path fill="#ebf4ff" d="M-12 76Q-27 36 0 3Q27 36 12 76Z" />
          <path fill="var(--suit)" d="M-13 26L0 3 13 26ZM-13 73H13V81H-13Z" />
          <circle cy="46" r="9" fill="#5ad9ff" />
        </g>
      </svg>
      <Hangar />
      <div className="stardust">
        {Array.from({ length: 10 }, (_, i) => (
          <i
            key={i}
            style={{
              left: (i % 2 ? 77 + i * 1.8 : 21 - i * 1.8) + "%",
              bottom: 26 + (i % 4) * 9 + "%",
              animationDelay: -i * 0.69 + "s",
            }}
          />
        ))}
      </div>
      <Pilot greeting suit={suit} outfit={outfit ?? {}} />
    </div>
  );
}
