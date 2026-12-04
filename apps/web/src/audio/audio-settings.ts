export type AudioSettings = {
  enabled: boolean;
  muted: boolean;
  master: number;
  music: number;
  effects: number;
  ui: number;
};

export const audioKey = "mindclash.audio";
export const audioDefaults: AudioSettings = {
  enabled: false,
  muted: false,
  master: 50,
  music: 30,
  effects: 65,
  ui: 45,
};

export function decodeAudio(value: unknown): AudioSettings {
  const result = { ...audioDefaults };
  if (!value || typeof value !== "object") return result;
  const saved = value as Partial<AudioSettings>;
  result.enabled = saved.enabled === true;
  result.muted = saved.muted === true;
  for (const channel of ["master", "music", "effects", "ui"] as const) {
    const volume = saved[channel];
    if (typeof volume === "number" && Number.isFinite(volume))
      result[channel] = Math.round(Math.max(0, Math.min(100, volume)));
  }
  return result;
}

export function readAudio() {
  try {
    return decodeAudio(JSON.parse(localStorage.getItem(audioKey) ?? "null"));
  } catch {
    return { ...audioDefaults };
  }
}
