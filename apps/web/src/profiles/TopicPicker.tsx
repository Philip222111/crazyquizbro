import { useI18n } from "../i18n/LanguageProvider";
import { useEffect, useState } from "react";
import type { ProfileTopic } from "@mindclash/shared";
import { getCategoryTree } from "../system-data";

export function TopicPicker({
  title,
  selected,
  limit,
  change,
  rootsOnly = true,
}: {
  title: string;
  selected: readonly string[];
  limit: number;
  change: (value: string[]) => void;
  rootsOnly?: boolean;
}) {
  const { t, locale } = useI18n();
  const [topics, setTopics] = useState<ProfileTopic[]>();
  const [error, setError] = useState(false);
  const [attempt, retry] = useState(0);
  const [candidate, setCandidate] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    void getCategoryTree(controller.signal, true, locale).then(
      (tree) => {
        if (controller.signal.aborted) return;
        setError(false);
        setTopics(
          rootsOnly
            ? tree
            : tree.flatMap(function flatten(node): ProfileTopic[] {
                return [node, ...node.children.flatMap(flatten)];
              }),
        );
      },
      () => {
        if (!controller.signal.aborted) setError(true);
      },
    );
    return () => controller.abort();
  }, [attempt, rootsOnly, locale]);

  const byId = new Map(topics?.map((topic) => [topic.id, topic.name]));
  const options = topics?.filter((topic) => !selected.includes(topic.id)) ?? [];
  function move(index: number, step: number) {
    const next = [...selected];
    const from = next[index],
      to = next[index + step];
    if (!from || !to) return;
    [next[index], next[index + step]] = [to, from];
    change(next);
  }
  return (
    <fieldset className="profile-fieldset">
      <legend>
        {title}{" "}
        <small>
          {selected.length} {t("von")} {limit} {t("ausgewählt")}
        </small>
      </legend>
      {error && (
        <p role="alert">
          {t("Kategorien konnten nicht geladen werden.")}{" "}
          <button type="button" onClick={() => retry(attempt + 1)}>
            {t("Erneut laden")}
          </button>
        </p>
      )}
      {!topics && !error && (
        <p role="status">{t("Kategorien werden geladen …")}</p>
      )}
      <ol className="profile-order">
        {selected.map((id, index) => {
          const label = byId.get(id) ?? "Nicht verfügbare Kategorie";
          return (
            <li key={id}>
              <span>{label}</span>
              <div>
                <button
                  type="button"
                  aria-label={t("{title} nach oben", { title: label })}
                  disabled={index === 0}
                  onClick={() => move(index, -1)}
                >
                  ↑
                </button>
                <button
                  type="button"
                  aria-label={t("{title} nach unten", { title: label })}
                  disabled={index === selected.length - 1}
                  onClick={() => move(index, 1)}
                >
                  ↓
                </button>
                <button
                  type="button"
                  aria-label={t("{title} entfernen", { title: label })}
                  onClick={() =>
                    change(selected.filter((entry) => entry !== id))
                  }
                >
                  {t("Entfernen")}
                </button>
              </div>
            </li>
          );
        })}
      </ol>
      <label>
        <span className="profile-sr">{t("Kategorie auswählen")}</span>
        <select
          value={candidate}
          onChange={(event) => setCandidate(event.target.value)}
        >
          <option value="">{t("Wähle ein Thema")}</option>
          {options.map(({ id, name }) => (
            <option value={id} key={id}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <button
        type="button"
        className="ds-button ds-button--outline"
        disabled={
          !candidate || !byId.has(candidate) || selected.length >= limit
        }
        onClick={() => {
          change([...selected, candidate]);
          setCandidate("");
        }}
      >
        {t("Hinzufügen")}
      </button>
    </fieldset>
  );
}
