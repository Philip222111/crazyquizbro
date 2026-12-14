export function TimeDial({ fraction }: { fraction: number }) {
  return (
    <svg className="time-dial" viewBox="0 0 80 80" aria-hidden="true">
      <circle cx="40" cy="40" r="36" stroke="var(--raised)" />
      <circle
        cx="40" cy="40" r="36" pathLength="1"
        stroke="currentColor" strokeLinecap="round"
        strokeDasharray="1" strokeDashoffset={1 - Math.min(1, Math.max(0, fraction))}
        transform="rotate(-90 40 40)"
      />
    </svg>
  );
}
