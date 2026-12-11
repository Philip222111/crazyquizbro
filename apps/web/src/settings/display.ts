export type DisplaySettings = {
  collapsed: boolean;
  theme: "dark" | "light" | "system";
  motion: "full" | "reduced" | "off";
  background: "full" | "reduced" | "off";
  quality: "low" | "medium" | "high";
  particles: boolean;
  glow: boolean;
};

const defaults: DisplaySettings = {
  collapsed: false,
  theme: "dark",
  motion: "full",
  background: "full",
  quality: "medium",
  particles: true,
  glow: true,
};
export const displayKey = "mindclash.display";

export function readDisplay(): DisplaySettings {
  try {
    const saved: unknown = JSON.parse(
      localStorage.getItem(displayKey) ?? "null",
    );
    if (!saved || typeof saved !== "object") return { ...defaults };
    const value = saved as Record<string, unknown>;
    return {
      collapsed: value.collapsed === true,
      theme:
        value.theme === "light" || value.theme === "system" ? value.theme : "dark",
      motion:
        value.motion === "off" || value.motion === true
          ? "off"
          : value.motion === "reduced"
            ? "reduced"
            : "full",
      background:
        value.background === "off" || value.effects === true
          ? "off"
          : value.background === "reduced"
            ? "reduced"
            : "full",
      quality:
        value.quality === "low" || value.quality === "high"
          ? value.quality
          : "medium",
      particles: value.particles !== false,
      glow: value.glow !== false,
    };
  } catch {
    return { ...defaults };
  }
}
