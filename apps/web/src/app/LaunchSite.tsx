import type { OrbitMode } from "./Orbit";
import { Pilot } from "./Pilot";
import type { Outfit } from "@mindclash/shared/game";

export function LaunchSite({
  mode,
  suit,
  outfit,
}: {
  mode: OrbitMode;
  suit: number;
  outfit?: Outfit;
}) {
  return (
    <div aria-hidden="true" className="launch-site" data-shape={mode}>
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
        <g transform="translate(710 143) rotate(-24)">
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
          fill="#6847ad"
          d="M0 327L106 211 198 292 269 241 349 310 422 274 540 324 661 260 727 295 800 237V500H0Z"
        />
        <path
          fill="#3c3789"
          d="M0 372L110 310 132 320 237 266 342 345 390 308 448 339 577 294 635 322 728 279 800 324V500H0Z"
        />
        <path
          fill="#b7a8fa"
          d="M180 296L237 266 279 298 233 280 218 299 219 288ZM652 314L728 279 759 298 732 290 723 302 717 293Z"
        />
        <path
          fill="#201c59"
          d="M0 370L159 326 184 344 260 313 310 351 450 367 633 333 677 348 800 310V500H0Z"
        />
        <path fill="#101335" d="M0 377H800V500H0Z" />
        <path
          stroke="#726aca"
          strokeWidth="1.5"
          opacity=".45"
          d="M0 379H800M0 392H800M0 416H800M0 465H800M500 378L15 500M525 378L300 500M560 378L590 500M600 378L800 500"
        />
        <path
          stroke="#a5faff"
          strokeWidth="3"
          strokeDasharray="14 18"
          d="M0 378H800"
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
      <div className="landing-pad" />
      <Pilot suit={suit} outfit={outfit ?? {}} />
    </div>
  );
}
