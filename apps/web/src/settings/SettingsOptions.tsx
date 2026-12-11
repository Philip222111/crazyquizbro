import { useI18n } from "../i18n/LanguageProvider";
import { useId, useState } from "react";
import { Volume2 } from "lucide-react";
import { Button, Slider, Switch } from "../components/ui";
import { audio } from "../audio/AudioService";
import {
  audioKey,
  readAudio,
  type AudioSettings,
} from "../audio/audio-settings";
import type { DisplaySettings } from "./display";

type Choice<T> = readonly [T, string];
const levels = [
  ["full", "Vollständig"],
  ["reduced", "Reduziert"],
  ["off", "Deaktiviert"],
] as const;
const quality = [
  ["low", "Niedrig"],
  ["medium", "Mittel"],
  ["high", "Hoch"],
] as const;
const themes = [
  ["dark", "Dunkles Farbschema"],
  ["light", "Helles Farbschema"],
  ["system", "System übernehmen"],
] as const;

function SelectSetting<T extends string>({
  label,
  options,
  value,
  change,
}: {
  label: string;
  options: readonly Choice<T>[];
  value: T;
  change: (value: T) => void;
}) {
  const { label: localized } = useI18n();
  const id = useId();
  return (
    <div className="settings-select">
      <label htmlFor={id}>{label}</label>
      <select
        id={id}
        value={value}
        onChange={(event) => {
          const option = options.find(([id]) => id === event.target.value);
          if (option) change(option[0]);
        }}
      >
        {options.map(([id, title]) => (
          <option key={id} value={id}>
            {localized(title)}
          </option>
        ))}
      </select>
    </div>
  );
}

export function DisplayOptions({
  value,
  change,
  showSidebar = true,
  themeOnly = false,
}: {
  value: DisplaySettings;
  change: (patch: Partial<DisplaySettings>) => void;
  showSidebar?: boolean;
  themeOnly?: boolean;
}) {
  const { t } = useI18n();
  const theme = <SelectSetting
    label={t("Farbschema")}
    value={value.theme}
    options={themes}
    change={(theme) => change({ theme })}
  />;
  if (themeOnly) return theme;
  return (
    <div className="settings-options">
      {showSidebar && (
        <>
          {theme}
          <Switch
            label={t("Sidebar einklappen")}
            checked={value.collapsed}
            onChange={(event) => change({ collapsed: event.target.checked })}
          />
        </>
      )}
      <SelectSetting
        label={t("Animationen")}
        value={value.motion}
        options={levels}
        change={(motion) => change({ motion })}
      />
      <SelectSetting
        label={t("Hintergrundeffekte")}
        value={value.background}
        options={levels}
        change={(background) => change({ background })}
      />
      <SelectSetting
        label={t("Grafikqualität")}
        value={value.quality}
        options={quality}
        change={(quality) => change({ quality })}
      />
      <Switch
        label={t("Partikel anzeigen")}
        checked={value.particles}
        onChange={(event) => change({ particles: event.target.checked })}
      />
      <Switch
        label={t("Leuchteffekte anzeigen")}
        checked={value.glow}
        onChange={(event) => change({ glow: event.target.checked })}
      />
      <p>
        {t(
          "Die Bewegungseinstellung deines Geräts wird ebenfalls berücksichtigt.",
        )}
      </p>
    </div>
  );
}

const channels = {
  master: "Gesamtlautstärke",
  music: "Musiklautstärke",
  effects: "Spiel-Soundeffekte",
  ui: "UI-Soundlautstärke",
} as const;
type Volume = keyof typeof channels;
const volumeKeys = Object.keys(channels) as Volume[];

export function AudioOptions({ compact = false }: { compact?: boolean }) {
  const { t, label, locale } = useI18n();
  const [settings, setSettings] = useState(readAudio);
  const [status, setStatus] = useState("");
  function change(patch: Partial<AudioSettings>) {
    const next = { ...settings, ...patch };
    setSettings(next);
    audio.configure(next);
    setStatus("");
    try {
      localStorage.setItem(audioKey, JSON.stringify(next));
    } catch {
      setStatus("Die Änderung gilt für diesen Besuch.");
    }
  }
  async function preview(cue: "confirm" | "correct") {
    const channel = cue === "confirm" ? "ui" : "effects";
    if (
      !settings.enabled ||
      settings.muted ||
      !settings.master ||
      !settings[channel]
    ) {
      setStatus("Aktiviere Audio und stelle die Lautstärke des Kanals ein.");
      return;
    }
    const played = await audio.play(cue);
    setStatus(
      played
        ? "Testton abgespielt."
        : "Der Testton konnte gerade nicht abgespielt werden.",
    );
  }
  return (
    <div className="settings-options" data-sound="off">
      <Switch
        label={t("Audio aktivieren")}
        checked={settings.enabled}
        onChange={(event) => change({ enabled: event.target.checked })}
      />
      <Switch
        label={t("Stummschaltung")}
        checked={settings.muted}
        onChange={(event) => change({ muted: event.target.checked })}
      />
      <div className="settings-volumes">
        {volumeKeys.filter((channel) => !compact || channel !== "ui").map((channel) => (
          <div className="settings-volume" key={channel}>
            <Slider
              label={label(channels[channel])}
              min={0}
              max={100}
              value={settings[channel]}
              aria-valuetext={new Intl.NumberFormat(locale, {
                style: "percent",
              }).format(settings[channel] / 100)}
              onChange={(event) =>
                change({ [channel]: event.target.valueAsNumber })
              }
            />
            <output aria-hidden="true">{settings[channel]} %</output>
          </div>
        ))}
      </div>
      <p>
        {t(
          "Die Musiklautstärke wird gespeichert. Für dieses Entwicklungsstadium sind noch keine Musikstücke eingebunden.",
        )}
      </p>
      <div className="ds-actions">
        <Button variant="outline" onClick={() => void preview("confirm")}>
          <Volume2 size={18} aria-hidden="true" />
          {t("UI-Testton")}
        </Button>
        <Button variant="outline" onClick={() => void preview("correct")}>
          <Volume2 size={18} aria-hidden="true" />
          {t("Spiel-Testton")}
        </Button>
      </div>
      <p role="status">{label(status)}</p>
    </div>
  );
}
