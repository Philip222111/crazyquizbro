import { useState } from "react";
import {
  defaultShowSettings,
  type ShowSettings,
} from "@mindclash/shared/quizshow";
import {
  BookOpen,
  Check,
  ChevronDown,
  Minus,
  Music,
  Plus,
  ShieldCheck,
  Timer,
  Users,
  Volume2,
  WandSparkles,
} from "lucide-react";
import { Button, IconButton, Switch } from "../components/ui";
import { useI18n } from "../i18n/LanguageProvider";
import { worldStyle, worldTheme } from "../design-system/themes";
import { useCoreWorlds } from "../app/CoreWorlds";
import { LobbyVisibility } from "../lobby/Entry";

const toggles = [
  ["jokers", "Joker", WandSparkles],
  ["safety", "Sicherheitsstufen", ShieldCheck],
  ["music", "Musik", Music],
  ["effects", "Soundeffekte", Volume2],
] as const;

export function EditorActions({
  disabled,
  close,
}: {
  disabled: boolean;
  close: () => void;
}) {
  const { t } = useI18n();
  return (
    <footer className="ds-dialog-actions">
      <Button variant="outline" onClick={close}>
        {t("Abbrechen")}
      </Button>
      <Button type="submit" disabled={disabled}>
        <Check aria-hidden size={19} />
        {t("Speichern")}
      </Button>
    </footer>
  );
}

export function ShowSettingsForm({
  initial,
  readOnly,
  save,
  busy,
  occupied,
  close,
  error,
}: {
  initial: ShowSettings;
  readOnly: boolean;
  save: (settings: ShowSettings) => void;
  busy: boolean;
  occupied: number;
  close: () => void;
  error: string;
}) {
  const { t } = useI18n();
  const worlds = useCoreWorlds();
  const [settings, setSettings] = useState(initial);
  const { capacity, roots, seconds } = settings;
  const dirty = JSON.stringify(settings) !== JSON.stringify(initial);
  const min = Math.max(1, occupied);
  const limit = 12;
  const standard = seconds.every(
    (value, i) => value === defaultShowSettings.seconds[i],
  );
  const active = seconds.filter(Boolean);
  const timing = standard
    ? t("Standard")
    : !active.length
      ? t("Deaktiviert")
      : t("Angepasst");
  return (
    <form
      onInvalid={(event) => {
        const group = (event.target as HTMLElement).closest("details");
        if (group) group.open = true;
      }}
      onSubmit={(event) => {
        event.preventDefault();
        if (dirty && !busy && !readOnly && capacity >= min) save(settings);
      }}
    >
      <div className="editor-scroll ds-dialog-scroll">
        <fieldset className="rule-grid" disabled={busy || readOnly}>
          <LobbyVisibility
            isPublic={settings.public}
            change={(value) => setSettings({ ...settings, public: value })}
          />
          <div className="rule-capacity">
            <label htmlFor="room-capacity">
              <Users aria-hidden />
              {t("Maximale Spieleranzahl")}
            </label>
            <div className="rule-stepper">
              <IconButton
                variant="ghost"
                label={t("Spielerlimit senken")}
                disabled={capacity <= min}
                onClick={() =>
                  setSettings({
                    ...settings,
                    capacity: Math.max(min, Math.min(10, capacity - 1)),
                  })
                }
              >
                <Minus aria-hidden size={18} />
              </IconButton>
              <input
                id="room-capacity"
                type="number"
                inputMode="numeric"
                min={min}
                max={10}
                required
                value={capacity || ""}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    capacity: Number(event.target.value),
                  })
                }
              />
              <IconButton
                variant="ghost"
                label={t("Spielerlimit erhöhen")}
                disabled={capacity >= 10}
                onClick={() =>
                  setSettings({
                    ...settings,
                    capacity: Math.max(min, capacity + 1),
                  })
                }
              >
                <Plus aria-hidden size={18} />
              </IconButton>
            </div>
          </div>
          <div className="rule-switches">
            {toggles.map(([key, label, Icon]) => (
              <div key={key}>
                <Icon aria-hidden />
                <Switch
                  label={t(label)}
                  checked={settings[key]}
                  onChange={(event) =>
                    setSettings({ ...settings, [key]: event.target.checked })
                  }
                />
              </div>
            ))}
          </div>
        </fieldset>
        <details className="rule-group">
          <summary>
            <BookOpen aria-hidden />
            {t("Wissenswelten")}
            <strong>
              {roots.length ? roots.length + " / " + limit : t("Alle")}
            </strong>
            <ChevronDown aria-hidden />
          </summary>
          {worlds.failed ? (
            <Button variant="outline" onClick={worlds.reload}>
              {t("Erneut laden")}
            </Button>
          ) : worlds.nodes ? (
            <fieldset disabled={busy || readOnly} className="rule-worlds">
              <Button
                variant="outline"
                aria-pressed={!roots.length}
                onClick={() => setSettings({ ...settings, roots: [] })}
              >
                {t("Alle Wissenswelten")}
              </Button>
              {worlds.nodes.map(({ id, name, slug }) => {
                const selected = roots.includes(id);
                const { icon: Icon } = worldTheme(slug);
                return (
                  <Button
                    key={id}
                    variant="outline"
                    style={worldStyle(slug)}
                    aria-pressed={selected}
                    disabled={roots.length >= limit && !selected}
                    onClick={() =>
                      setSettings({
                        ...settings,
                        roots: selected
                          ? roots.filter((value) => value !== id)
                          : [...roots, id],
                      })
                    }
                  >
                    <Icon size={18} aria-hidden />
                    {name}
                    {selected && <Check size={16} aria-hidden />}
                  </Button>
                );
              })}
            </fieldset>
          ) : (
            <p role="status">{t("Wird geladen …")}</p>
          )}
        </details>
        <details className="rule-group">
          <summary>
            <Timer aria-hidden />
            {t("Zeitlimits pro Stufe")}
            <strong>{timing}</strong>
            <ChevronDown aria-hidden />
          </summary>
          <p>{t("0 Sekunden schaltet den Timer für diese Stufe aus.")}</p>
          <fieldset className="rule-timers" disabled={busy || readOnly}>
            {!readOnly && (
              <div>
                <Button
                  variant="outline"
                  disabled={standard}
                  onClick={() =>
                    setSettings({
                      ...settings,
                      seconds: defaultShowSettings.seconds,
                    })
                  }
                >
                  {t("Standard")}
                </Button>
                <Button
                  variant="outline"
                  disabled={!active.length}
                  onClick={() =>
                    setSettings({ ...settings, seconds: seconds.map(() => 0) })
                  }
                >
                  {t("Alle Timer ausschalten")}
                </Button>
              </div>
            )}
            {seconds.map((value, index) => (
              <label key={index}>
                {t("Stufe {level}", { level: index + 1 })}
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={180}
                  required
                  value={Number.isNaN(value) ? "" : value}
                  onChange={(event) =>
                    setSettings({
                      ...settings,
                      seconds: seconds.map((old, position) =>
                        position === index ? event.target.valueAsNumber : old,
                      ),
                    })
                  }
                />
              </label>
            ))}
          </fieldset>
        </details>
      </div>
      {error && <p role="alert">{error}</p>}
      {!readOnly && <EditorActions disabled={!dirty || busy} close={close} />}
    </form>
  );
}
