import { useState, type FormEvent } from "react";
import {
  trainingConfigSchema,
  type TrainingConfig,
} from "@mindclash/shared/training";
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
  disabled,
  onLoad,
}: {
  account: string;
  config: TrainingConfig;
  disabled: boolean;
  onLoad: (config: TrainingConfig) => void;
}) {
  const key = "mindclash.training.presets.v1:" + account;
  const [presets, setPresets] = useState(() => readPresets(key));
  const [name, setName] = useState("");
  const [selected, setSelected] = useState("");
  const [message, setMessage] = useState("");
  const active = presets.find((preset) => preset.name === selected);
  function persist(next: Preset[], success: string) {
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setPresets(next);
      setMessage(success);
      return true;
    } catch {
      setMessage("Der Browser konnte die Vorlagen nicht speichern.");
      return false;
    }
  }
  function save(event: FormEvent<HTMLFormElement>) {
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
      persist(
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
      <summary>Meine Vorlagen auf diesem Gerät</summary>
      <div className="training-saved-presets">
        <form onSubmit={save}>
          <label className="training-field">
            Vorlagenname
            <input
              type="text"
              value={name}
              maxLength={maxNameLength}
              onChange={(event) => setName(event.target.value)}
              disabled={disabled}
            />
          </label>
          <Button type="submit" disabled={disabled || !name.trim()}>
            Konfiguration speichern
          </Button>
        </form>
        {presets.length > 0 && (
          <div>
            <label className="training-field">
              Gespeicherte Vorlage
              <select
                value={selected}
                disabled={disabled}
                onChange={(event) => setSelected(event.target.value)}
              >
                <option value="">Vorlage auswählen</option>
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
                Laden
              </Button>
              <Button
                disabled={disabled || !active}
                onClick={() => {
                  if (
                    persist(
                      presets.filter(({ name }) => name !== selected),
                      "Vorlage entfernt.",
                    )
                  )
                    setSelected("");
                }}
              >
                Entfernen
              </Button>
            </div>
          </div>
        )}
      </div>
      <p role="status" className="training-muted">
        {message}
      </p>
    </details>
  );
}
