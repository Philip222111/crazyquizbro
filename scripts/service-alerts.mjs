// A monitor supplies numeric HTTP statuses (0 on transport failure) and a
// boolean from SMTP verification. No headers, response bodies or URLs cross
// the delivery boundary. Two consecutive observations suppress single blips.
export function serviceAlerts(deliver) {
  const states = new Map();
  return async function observe({ live, database, ready, smtp }) {
    // Loss of a parent probe must not be mistaken for a child recovery.
    const probes = [
      ["api", live === 200],
      ["database", live === 200 ? database === 200 : undefined],
      [
        "readiness",
        live === 200 && database === 200 ? ready === 200 : undefined,
      ],
      ["smtp", smtp],
    ];
    for (const [service, healthy] of probes) {
      const state = states.get(service) ?? { healthy: true, changes: 0 };
      states.set(service, state);
      if (typeof healthy !== "boolean" || state.healthy === healthy) {
        state.changes = 0;
      } else if (++state.changes >= 2) {
        // Retry on the next sample if the receiver could not acknowledge.
        await deliver({ service, phase: healthy ? "recovered" : "outage" });
        state.healthy = healthy;
        state.changes = 0;
      }
    }
  };
}
