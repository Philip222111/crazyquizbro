import { useState } from "react";
import { Bot, ChevronRight } from "lucide-react";
import {
  botDifficulties,
  type BotChoice,
  type BotSummary,
} from "@mindclash/shared/training";
import { ProfileAvatar } from "../profiles/ProfileArt";
import { worldStyle } from "../design-system/themes";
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
const topic = (slug: string) => slug.replaceAll("-", " ");

export function BotPicker({
  bots,
  choices,
  update,
}: {
  bots: BotSummary[];
  choices: BotChoice[];
  update: (choices: BotChoice[]) => void;
}) {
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
          <h2 id="bot-picker">Computergegner</h2>
          <p>
            Avatar, Wissensprofil und Schwierigkeitsstufe vor dem Start wählen.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={(event) => {
            event.currentTarget.focus();
            setCompare(true);
          }}
        >
          Bots vergleichen
        </Button>
      </div>
      {choices.length > 1 && (
        <nav className="training-slots" aria-label="Bot-Plätze">
          {choices.map((item, i) => (
            <button
              type="button"
              key={i}
              aria-pressed={index === i}
              onClick={() => selectSlot(i)}
            >
              Bot {i + 1} ·{" "}
              {bots.find((bot) => bot.id === item.personality)?.name ??
                "Zufall"}
            </button>
          ))}
        </nav>
      )}
      <label className="training-field">
        Bot-Schwierigkeit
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
              {difficultyNames[item]}
            </option>
          ))}
        </select>
      </label>
      <p className="training-muted">
        {difficultyNames[choice.difficulty]} nutzt typischerweise{" "}
        {tempo[choice.difficulty]} des Antwortfensters. Persönlichkeit und Frage
        beeinflussen das Tempo.
      </p>
      <div
        className="training-bots"
        role="group"
        aria-label="Bot-Persönlichkeit"
      >
        <button
          className="training-bot"
          type="button"
          aria-pressed={!choice.personality}
          onClick={() => change({ personality: null })}
        >
          <Bot size={36} aria-hidden="true" />
          <strong>Zufälliger Gegner</strong>
          <small>Server wählt beim Erstellen</small>
        </button>
        {bots.map((bot) => (
          <button
            className="training-bot"
            key={bot.id}
            type="button"
            style={worldStyle(bot.avatar)}
            aria-pressed={bot.id === choice.personality}
            disabled={choices.some(
              (other, i) => i !== index && other.personality === bot.id,
            )}
            onClick={() => change({ personality: bot.id })}
          >
            <ProfileAvatar avatar={bot.avatar} size={42} />
            <strong>{bot.name}</strong>
            <small>{behaviorLabels[bot.behavior]}</small>
            <span>{bot.description}</span>
          </button>
        ))}
      </div>
      {selected && (
        <p className="training-muted">
          <ChevronRight size={16} aria-hidden="true" />
          {selected.name} · Stärken{" "}
          {selected.strengths.map(topic).join(", ") || "ausgewogen"} · Schwächen{" "}
          {selected.weaknesses.map(topic).join(", ") || "keine Spezialisierung"}
        </p>
      )}
      <Modal
        open={compare}
        close={() => setCompare(false)}
        title="Computergegner vergleichen"
      >
        <ul className="training-bot-compare">
          {bots.map((bot) => (
            <li key={bot.id}>
              <strong>{bot.name}</strong> · {behaviorLabels[bot.behavior]}
              <p>
                Stärken {bot.strengths.map(topic).join(", ") || "ausgewogen"} ·
                Schwächen{" "}
                {bot.weaknesses.map(topic).join(", ") ||
                  "keine Spezialisierung"}
              </p>
            </li>
          ))}
        </ul>
      </Modal>
    </section>
  );
}
