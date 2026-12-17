// Initial screening heuristic in Unicode code points. Reserve a second for
// choosing a target. This is not a measurement of individual reading speed.
export const readingLimits = {
  sprint: { prompt: 56, option: 18, options: 4, total: 80 },
  duel: { prompt: 168, option: 54, options: 6, total: 280 },
} as const;
