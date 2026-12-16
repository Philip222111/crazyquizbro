// The arch frames the launch window. Floor and dais share the pilot's centre line.
export function Hangar() {
  return (
    <>
      <svg
        className="bay-frame"
        viewBox="0 0 800 500"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="rib" x2=".2" y2="1">
            <stop stopColor="#080d24" />
            <stop offset=".38" stopColor="#343971" />
            <stop offset=".5" stopColor="#101331" />
            <stop offset="1" stopColor="#7364bb" />
          </linearGradient>
          <linearGradient id="steel" x2="0" y2="1">
            <stop stopColor="#afb3ed" />
            <stop offset=".1" stopColor="#505a99" />
            <stop offset=".46" stopColor="#232958" />
            <stop offset="1" stopColor="#090e27" />
          </linearGradient>
          <pattern
            id="port"
            width="67"
            height="61"
            patternUnits="userSpaceOnUse"
          >
            <path
              fill="#463b86"
              d="M0 61V35H8V25H15V61M28 61V17H33V5H35V17H44V61M50 61V39H65V61"
            />
            <path
              stroke="#ffd7b5"
              strokeWidth="2"
              d="M29 21h12m-10 5h4m-3 6h7M1 40h8m45 3h7"
            />
            <path fill="#282661" d="M8 61V47H18V31H29V44H49V51H67V61" />
            <path
              stroke="#95deff"
              strokeWidth="2"
              d="M19 35h8m-6 6h4m9 8h12m-33 4h10"
            />
          </pattern>
          <g id="support">
            <path
              fill="#090d26"
              stroke="#ac9beb"
              strokeWidth="3"
              d="M0 336V80L112 -8H210L56 105V268L104 336Z"
            />
            <path
              fill="url(#rib)"
              d="M0 330V108L145 -5H193L45 101V282L93 330Z"
            />
            <path fill="url(#steel)" d="M0 276L23 251L87 326H56Z" />
            <path
              stroke="#818acd"
              strokeWidth="3"
              fill="none"
              d="M35 241V98L164 1"
            />
            <path
              stroke="#72ebff"
              strokeWidth="6"
              d="M49 81L117 30M21 151V224"
            />
            <path stroke="white" strokeWidth="2" d="M49 81L117 30M21 151V224" />
            <path
              stroke="#05081e"
              strokeWidth="5"
              d="M0 124H49M0 131H49M0 138H49M17 244H48"
            />
          </g>
        </defs>
        <path fill="url(#port)" d="M0 244H800V305H0Z" />
        <path stroke="#191841" strokeWidth="5" d="M0 288H800M0 301H800" />
        <path
          stroke="#131538"
          strokeWidth="19"
          strokeDasharray="4 30"
          d="M0 298H800"
        />
        <path fill="url(#steel)" d="M0 303H800V343H0Z" />
        <path
          stroke="#7ee9ff"
          strokeWidth="3"
          strokeDasharray="26 6 5 12"
          d="M0 309H800"
        />
        <use href="#support" x="208" />
        <use href="#support" transform="translate(828 0) scale(-1 1)" />
        <path
          fill="#090f27"
          stroke="#9796dd"
          strokeWidth="2"
          d="M0 -5H800V21H701L666 42H446L412 21H0Z"
        />
        <path fill="url(#steel)" d="M353 0H763L700 16H679L659 31H450L423 15Z" />
        <path fill="#d7ffff" d="M463 21H649L636 29H475Z" />
        <path fill="url(#beam)" d="M463 29H649L780 390H355Z" />
        <linearGradient id="beam" x2="0" y2="1">
          <stop stopColor="#82edff" stopOpacity=".46" />
          <stop offset="1" stopColor="#579aff" stopOpacity="0" />
        </linearGradient>
      </svg>
      <div className="bay-floor">
        <div />
      </div>
      <svg
        className="dais"
        viewBox="-200 -54 400 130"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="hull">
            {[
              "#121632",
              "#6575a6",
              "#25254e",
              "#070c21",
              "#313761",
              "#565a93",
              "#131835",
            ].map((c, i) => (
              <stop key={c} offset={i / 6} stopColor={c} />
            ))}
          </linearGradient>
          <radialGradient id="deck">
            <stop stopColor="#12122e" />
            <stop offset=".72" stopColor="#384276" />
            <stop offset="1" stopColor="#8297cb" />
          </radialGradient>
        </defs>
        <ellipse cy="24" rx="198" ry="50" fill="#06081b" />
        <ellipse cy="18" rx="193" ry="48" fill="var(--pad)" />
        <path fill="url(#hull)" d="M-198 0H198V14A198 50 0 0 1 -198 14Z" />
        <ellipse
          rx="198"
          ry="50"
          fill="#0c1029"
          stroke="#7183b3"
          strokeWidth="2"
        />
        <ellipse
          rx="182"
          ry="44"
          fill="url(#deck)"
          stroke="var(--pad)"
          strokeWidth="5"
        />
        <ellipse
          rx="159"
          ry="38"
          stroke="#e0faff"
          strokeWidth="2"
          strokeDasharray="22 7"
          fill="none"
        />
        <ellipse
          rx="117"
          ry="29"
          stroke="#9198da"
          strokeWidth="2"
          fill="#171a37"
        />
        <ellipse rx="106" ry="23" fill="var(--pad)" opacity=".35" />
        <ellipse
          rx="88"
          ry="14"
          fill="#090a21"
          style={{ filter: "blur(5px)" }}
        />
        <path
          stroke="#a7faff"
          strokeWidth="4"
          d="M-174 31l29 10m6 2 14 4M174 31l-29 10m-6 2-14 4M-48 56h96"
        />
      </svg>
    </>
  );
}
