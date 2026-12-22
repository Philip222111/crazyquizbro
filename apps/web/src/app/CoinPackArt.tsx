import { useId } from "react";

// The four preview illustrations share the same coin, with taller stacks
// and extra highlights as the bundle grows.
const stacks = [
  [],
  [[91, 4]],
  [
    [78, 7],
    [137, 4],
  ],
  [
    [110, 10],
    [65, 6],
    [157, 5],
  ],
] as const;
const highlights = [
  [58, 36, 0.86],
  [161, 27, 1.15],
  [182, 55, 0.55],
  [33, 89, 0.8],
  [65, 15, 0.6],
] as const;

export function CoinPackArt({ index }: { index: number }) {
  const id = useId();
  const face = `url(#${id}-face)`;
  const edge = `url(#${id}-edge)`;
  return (
    <svg viewBox="0 0 220 132" width="223" height="133" aria-hidden>
      <defs>
        <linearGradient id={id + "-face"} x2="1" y2="1">
          <stop stopColor="#fff8c7" />
          <stop offset=".32" stopColor="#ffdc72" />
          <stop offset=".72" stopColor="#ffab35" />
          <stop offset="1" stopColor="#f58137" />
        </linearGradient>
        <linearGradient id={id + "-edge"}>
          <stop stopColor="#b55425" />
          <stop offset=".24" stopColor="#f4a339" />
          <stop offset=".34" stopColor="#ffd658" />
          <stop offset=".6" stopColor="#ed8a2d" />
          <stop offset=".84" stopColor="#ffc858" />
          <stop offset="1" stopColor="#b34f21" />
        </linearGradient>
        <g id={id + "-coin"}>
          <path
            d="M-27 0v9a27 9 0 0 0 54 0v-9z"
            fill={edge}
            stroke="#9c4d31"
            strokeWidth="1.3"
          />
          <ellipse
            rx="27"
            ry="9"
            fill={face}
            stroke="#ffe997"
            strokeWidth="1.6"
          />
          <ellipse
            rx="20"
            ry="6"
            fill="none"
            stroke="#e89432"
            strokeWidth="2"
          />
        </g>
      </defs>
      <ellipse
        cx="110"
        cy="119"
        rx={57 + index * 10}
        ry="8"
        fill="#161428"
        opacity=".7"
      />
      {stacks[index]?.map(([x, height]) => (
        <g key={x}>
          {Array.from({ length: height }, (_, row) => (
            <use key={row} href={`#${id}-coin`} x={x} y={105 - row * 9} />
          ))}
        </g>
      ))}
      <g
        transform={
          index === 0
            ? "translate(106 78) rotate(-13) scale(1.15)"
            : `translate(${index === 1 ? 133 : 109 + index} 86) rotate(17)`
        }
      >
        <ellipse
          cx="5"
          cy="3"
          rx="33"
          ry="36"
          fill={edge}
          stroke="#bc6232"
          strokeWidth="2"
        />
        <ellipse
          rx="33"
          ry="36"
          fill={face}
          stroke="#ffe899"
          strokeWidth="2.5"
        />
        <ellipse rx="26" ry="29" fill="none" stroke="#cf7626" strokeWidth="2" />
        <ellipse
          cy="1.9"
          rx="24.5"
          ry="27"
          fill="none"
          stroke="#ffec95"
          strokeWidth="1.7"
        />
        <path
          transform="translate(-18 -16)"
          d="M2 3H17L24 10L20 14L14 8H7V16L13 22L9 26L2 19ZM34 29H19L12 22L16 18L22 24H29V16L23 10L27 6L34 13Z"
          fill="#b95b21"
          stroke="#9b531e"
        />
      </g>
      {highlights.slice(0, 2 + index).map(([x, y, scale]) => (
        <path
          key={x}
          transform={`translate(${x} ${y}) scale(${scale})`}
          fill="#fff2aa"
          d="M0 -9L2 -2L8 0L2 2L0 9L-2 2L-8 0L-2 -2Z"
        />
      ))}
    </svg>
  );
}
