import { useState } from "react";
import { useI18n } from "../i18n/LanguageProvider";
import { categoryName } from "../i18n/categories";
import { Bot } from "lucide-react";
import {
  botDifficulties,
  type BotChoice,
  type BotSummary,
} from "@mindclash/shared/training";
import { ProfileAvatar } from "../profiles/ProfileArt";
import { Button, Modal } from "../components/ui";

export const behaviorLabels = {
  METHODICAL: "Methodisch",
  SPEED_FOCUSED: "Tempoorientiert",
  BALANCED: "Ausgeglichen",
  SPECIALIST: "Spezialisiert",
};
export const difficultyNames = {
  ROOKIE: "Rookie",
  CASUAL: "Casual",
  COMPETITIVE: "Competitive",
  EXPERT: "Expert",
  MINDMASTER: "Mindmaster",
};
const tempo = {
  ROOKIE: "55–90 %",
  CASUAL: "40–80 %",
  COMPETITIVE: "25–65 %",
  EXPERT: "15–50 %",
  MINDMASTER: "10–40 %",
};

export function BotPicker({
  bots,
  choices,
  update,
}: {
  bots: BotSummary[];
  choices: BotChoice[];
  update: (choices: BotChoice[]) => void;
}) {
  const { t, locale, label } = useI18n();
  const topic = (slug: string) => categoryName(slug, locale);
  const [slot, selectSlot] = useState(0);
  const [compare, setCompare] = useState(false);
  const index = Math.min(slot, choices.length - 1);
  const choice = choices[index];
  if (!choice) return null;
  const change = (patch: Partial<BotChoice>) =>
    update(
      choices.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    );
  const selected = bots.find((bot) => bot.id === choice.personality);
  return (
    <section className="training-panel bot-picker" aria-labelledby="bot-picker">
      <div className="training-section-head">
        <div>
          <h2 id="bot-picker">{t("Computergegner")}</h2>
          <p>
            {t(
              "Avatar, Wissensprofil und Schwierigkeitsstufe vor dem Start wählen.",
            )}
          </p>
        </div>
        <Button
          variant="outline"
          onClick={(event) => {
            event.currentTarget.focus();
            setCompare(true);
          }}
        >
          {t("Bots vergleichen")}
        </Button>
      </div>
      {choices.length > 1 && (
        <nav className="training-slots" aria-label={t("Bot-Plätze")}>
          {choices.map((item, i) => (
            <button
              type="button"
              key={i}
              aria-pressed={index === i}
              onClick={() => selectSlot(i)}
            >
              {t("Bot")} {i + 1} ·{" "}
              {bots.find((bot) => bot.id === item.personality)?.name ??
                t("Zufall")}
            </button>
          ))}
        </nav>
      )}
      <label className="training-field">
        {t("Bot-Schwierigkeit")}
        <select
          value={choice.difficulty}
          onChange={(event) => {
            const value = botDifficulties.find(
              (item) => item === event.target.value,
            );
            if (value) change({ difficulty: value });
          }}
        >
          {botDifficulties.map((item) => (
            <option key={item} value={item}>
              {label(difficultyNames[item])}
            </option>
          ))}
        </select>
      </label>
      <p className="training-muted">
        {label(difficultyNames[choice.difficulty])} {t("nutzt typischerweise")}{" "}
        {tempo[choice.difficulty]}{" "}
        {t(
          "des Antwortfensters. Persönlichkeit und Frage beeinflussen das Tempo.",
        )}
      </p>
      <div
        className="training-bots"
        role="group"
        aria-label={t("Bot-Persönlichkeit")}
      >
        <button
          className="training-bot"
          type="button"
          aria-pressed={!choice.personality}
          onClick={() => change({ personality: null })}
        >
          <Bot size={36} aria-hidden="true" />
          <strong>{t("Zufälliger Gegner")}</strong>
          <small>{t("Server wählt beim Erstellen")}</small>
        </button>
        {bots.map((bot) => (
          <button
            className="training-bot"
            key={bot.id}
            type="button"
            aria-pressed={bot.id === choice.personality}
            disabled={choices.some(
              (other, i) => i !== index && other.personality === bot.id,
            )}
            onClick={() => change({ personality: bot.id })}
          >
            <ProfileAvatar avatar={bot.avatar} size={42} />
            <strong>{bot.name}</strong>
            <small>{label(behaviorLabels[bot.behavior])}</small>
          </button>
        ))}
      </div>
      {selected && (
        <div className="training-opponent" aria-live="polite">
          <ProfileAvatar avatar={selected.avatar} size={60} />
          <div>
            <h3>{selected.name}</h3>
            <p>{label(selected.description)}</p>
            <p>
              {t("Stärken")}{" "}
              {selected.strengths.map(topic).join(", ") || label("ausgewogen")}{" "}
              {t("· Schwächen")}{" "}
              {selected.weaknesses.map(topic).join(", ") ||
                label("keine Spezialisierung")}
            </p>
          </div>
        </div>
      )}
      <Modal
        open={compare}
        close={() => setCompare(false)}
        title={t("Computergegner vergleichen")}
      >
        <ul className="training-bot-compare">
          {bots.map((bot) => (
            <li key={bot.id}>
              <strong>{bot.name}</strong> ·{" "}
              {label(behaviorLabels[bot.behavior])}
              <p>
                {t("Stärken")}{" "}
                {bot.strengths.map(topic).join(", ") || label("ausgewogen")}{" "}
                {t("· Schwächen")}{" "}
                {bot.weaknesses.map(topic).join(", ") ||
                  label("keine Spezialisierung")}
              </p>
            </li>
          ))}
        </ul>
      </Modal>
    </section>
  );
}
