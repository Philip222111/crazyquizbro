import { useI18n } from "../i18n/LanguageProvider";
import { useState, type FormEvent } from "react";
import {
  trainingConfigSchema,
  type TrainingConfig,
} from "@mindclash/shared/training";
import { usePlayer } from "../profiles/PlayerProvider";
import { Button } from "../components/ui";

type Preset = { name: string; config: TrainingConfig };
const maxPresets = 12;
const maxNameLength = 50;

function readPresets(key: string): Preset[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
    if (!Array.isArray(value)) return [];
    return value.slice(0, maxPresets).flatMap((entry: unknown) => {
      if (!entry || typeof entry !== "object" || !("name" in entry)) return [];
      if (
        typeof entry.name !== "string" ||
        !entry.name.trim() ||
        entry.name.length > maxNameLength
      )
        return [];
      const parsed = trainingConfigSchema.safeParse(
        "config" in entry ? entry.config : undefined,
      );
      return parsed.success ? [{ name: entry.name, config: parsed.data }] : [];
    });
  } catch {
    return [];
  }
}

export function SavedTrainingPresets({
  account,
  config,
  disabled: locked,
  onLoad,
}: {
  account: string;
  config: TrainingConfig;
  disabled: boolean;
  onLoad: (config: TrainingConfig) => void;
}) {
  const { t, label: localized } = useI18n();
  const key = "mindclash.training.presets.v1:" + account;
  const { profile, busy, save: update } = usePlayer();
  const [legacy] = useState(() => readPresets(key));
  const presets = profile?.trainingPresets ?? [];
  const disabled = locked || busy || !profile || profile.id !== account;
  const [name, setName] = useState("");
  const [selected, setSelected] = useState("");
  const [message, setMessage] = useState("");
  const active = presets.find((preset) => preset.name === selected);
  async function persist(next: Preset[], success: string) {
    try {
      if (!profile || disabled) return false;
      await update({ revision: profile.revision, trainingPresets: next });
      setMessage(success);
      return true;
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Die Vorlagen konnten nicht gespeichert werden.",
      );
      return false;
    }
  }
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const label = name.normalize("NFC").trim();
    const checked = trainingConfigSchema.safeParse(config);
    if (!checked.success) {
      setMessage(
        checked.error.issues[0]?.message ?? "Prüfe die Trainingskonfiguration.",
      );
      return;
    }
    if (!label || label.length > maxNameLength) {
      setMessage("Gib einen Namen mit 1 bis 50 Zeichen ein.");
      return;
    }
    if (
      presets.some(
        (preset) =>
          preset.name.toLocaleLowerCase("de-CH") ===
          label.toLocaleLowerCase("de-CH"),
      )
    ) {
      setMessage("Dieser Vorlagenname ist bereits vergeben.");
      return;
    }
    if (presets.length >= maxPresets) {
      setMessage("Es sind bereits zwölf Vorlagen gespeichert.");
      return;
    }
    if (
      await persist(
        [...presets, { name: label, config: checked.data }],
        "Vorlage gespeichert.",
      )
    ) {
      setSelected(label);
      setName("");
    }
  }
  return (
    <details className="training-preset-panel">
      <summary>{t("Meine Trainingsvorlagen")}</summary>
      <div className="training-saved-presets">
        <form onSubmit={save}>
          <label className="training-field">
            {t("Vorlagenname")}
            <input
              type="text"
              value={name}
              maxLength={maxNameLength}
              onChange={(event) => setName(event.target.value)}
              disabled={disabled}
            />
          </label>
          <Button type="submit" disabled={disabled || !name.trim()}>
            {t("Konfiguration speichern")}
          </Button>
        </form>
        {legacy.length > 0 && (
          <label className="training-field">
            {t("Alte Gerätevorlage zur Übernahme laden")}
            <select
              value=""
              disabled={disabled}
              onChange={(event) => {
                const preset = legacy[Number(event.target.value)];
                if (preset) {
                  onLoad(preset.config);
                  setName(preset.name);
                  setMessage(
                    "Gerätevorlage geladen. Zum Übernehmen im Konto speichern.",
                  );
                }
              }}
            >
              <option value="">{t("Gerätevorlage auswählen")}</option>
              {legacy.map((preset, index) => (
                <option key={index} value={index}>
                  {preset.name}
                </option>
              ))}
            </select>
          </label>
        )}
        {presets.length > 0 && (
          <div>
            <label className="training-field">
              {t("Gespeicherte Vorlage")}
              <select
                value={selected}
                disabled={disabled}
                onChange={(event) => setSelected(event.target.value)}
              >
                <option value="">{t("Vorlage auswählen")}</option>
                {presets.map(({ name }) => (
                  <option key={name}>{name}</option>
                ))}
              </select>
            </label>
            <div className="training-actions">
              <Button
                disabled={disabled || !active}
                onClick={() => {
                  if (active) {
                    onLoad(active.config);
                    setMessage("Vorlage geladen.");
                  }
                }}
              >
                {t("Laden")}
              </Button>
              <Button
                disabled={disabled || !active}
                onClick={async () => {
                  if (active)
                    await persist(
                      presets.map((preset) =>
                        preset === active ? { ...active, config } : preset,
                      ),
                      "Vorlage aktualisiert.",
                    );
                }}
              >
                {t("Konfiguration aktualisieren")}
              </Button>
              <Button
                disabled={disabled || !active}
                onClick={async () => {
                  if (
                    await persist(
                      presets.filter(({ name }) => name !== selected),
                      "Vorlage entfernt.",
                    )
                  )
                    setSelected("");
                }}
              >
                {t("Entfernen")}
              </Button>
            </div>
          </div>
        )}
      </div>
      <p role="status" className="training-muted">
        {localized(message)}
      </p>
    </details>
  );
}
