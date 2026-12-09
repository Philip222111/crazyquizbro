import { CatalogLabel, useI18n } from "../../i18n/LanguageProvider";
import { useId, type ComponentProps, type ReactNode } from "react";
import {
  questionFormats,
  type QuestionFormat,
  type QuestionSolution,
} from "@mindclash/shared/questions";

export function field(
  label: string,
  value: string | number,
  change: (value: string) => void,
  type = "text",
) {
  return (
    <QuestionField label={label} value={value} change={change} type={type} />
  );
}
function QuestionField({
  label,
  value,
  change,
  type,
}: {
  label: string;
  value: string | number;
  change: (value: string) => void;
  type: string;
}) {
  const { label: localized } = useI18n();
  const id = useId();
  return (
    <div className="admin-field">
      <label htmlFor={id}>{localized(label)}</label>
      <input
        id={id}
        type={type}
        step={type === "number" ? "any" : undefined}
        value={value}
        onChange={(event) => change(event.target.value)}
      />
    </div>
  );
}
export function QuestionTextarea({
  label,
  ...props
}: { label: string } & Omit<ComponentProps<"textarea">, "id">) {
  const { label: localized } = useI18n();
  const id = useId();
  return (
    <div className="admin-field">
      <label htmlFor={id}>{localized(label)}</label>
      <textarea {...props} id={id} />
    </div>
  );
}
export function flag(
  label: string,
  value: boolean,
  change: (value: boolean) => void,
) {
  return (
    <label className="question-check">
      <input
        type="checkbox"
        checked={value}
        onChange={(event) => change(event.target.checked)}
      />
      <CatalogLabel source={label} />
    </label>
  );
}
const number = (value: string) => (value === "" ? 0 : Number(value));
const list = (value: string) =>
  value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
function lines(
  label: string,
  value: string[],
  change: (value: string[]) => void,
) {
  return (
    <QuestionTextarea
      label={label}
      defaultValue={value.join("\n")}
      onBlur={(event) => change(list(event.target.value))}
    />
  );
}
const asset = {
  id: "",
  description: "",
  altText: "",
  license: "",
  credit: "",
  source: "",
};
export function blankSolution(format: QuestionFormat): QuestionSolution {
  const numeric = {
    value: 0,
    unit: "",
    requireUnit: false,
    decimals: 0,
    absoluteTolerance: 0,
    relativeTolerance: 0,
  };
  switch (format) {
    case "MULTIPLE_CHOICE":
      return {
        format,
        options: [
          { text: "", correct: true },
          { text: "", correct: false },
        ],
      };
    case "MULTIPLE_SELECT":
      return {
        format,
        options: [
          { text: "", correct: true },
          { text: "", correct: true },
          { text: "", correct: false },
        ],
      };
    case "TRUE_FALSE":
      return { format, answer: true };
    case "FREE_TEXT":
      return {
        format,
        answers: [],
        caseSensitive: false,
        foldUmlauts: false,
        ignorePunctuation: false,
      };
    case "NUMBER":
    case "ESTIMATE":
      return { format, ...numeric };
    case "ORDER":
      return { format, items: ["", ""] };
    case "MATCHING":
      return {
        format,
        left: [
          { id: "a", text: "" },
          { id: "b", text: "" },
        ],
        right: [
          { id: "x", text: "" },
          { id: "y", text: "" },
        ],
        pairs: [
          ["a", "x"],
          ["b", "y"],
        ],
      };
    case "CLOZE":
      return { format, template: "{a}", gaps: [{ id: "a", answers: [] }] };
    case "TIMELINE":
      return {
        format,
        events: [
          { text: "", year: 0, precision: "EXACT" },
          { text: "", year: 1, precision: "EXACT" },
        ],
      };
    case "IMAGE":
    case "AUDIO":
      return { format, asset, answers: [] };
    case "MAP":
      return { format, latitude: 0, longitude: 0, radiusKm: 1, region: "" };
    case "HOTSPOT":
      return { format, asset, x: 0.5, y: 0.5, radius: 0.1 };
  }
}
function changeAt<T>(items: T[], index: number, next: T) {
  return items.map((item, current) => (index === current ? next : item));
}
function move<T>(items: T[], index: number, delta: number) {
  const copy = [...items],
    removed = copy.splice(index, 1);
  copy.splice(index + delta, 0, ...removed);
  return copy;
}
function rowActions<T>(
  items: T[],
  index: number,
  change: (items: T[]) => void,
  min: number,
  t: ReturnType<typeof useI18n>["t"],
) {
  return (
    <div className="question-inline">
      <button
        type="button"
        aria-label={t("Eintrag {n} nach oben", { n: index + 1 })}
        disabled={index === 0}
        onClick={() => change(move(items, index, -1))}
      >
        ↑
      </button>
      <button
        type="button"
        aria-label={t("Eintrag {n} nach unten", { n: index + 1 })}
        disabled={index === items.length - 1}
        onClick={() => change(move(items, index, 1))}
      >
        ↓
      </button>
      <button
        type="button"
        disabled={items.length <= min}
        onClick={() => change(items.filter((_, i) => i !== index))}
      >
        {t("Entfernen")}
      </button>
    </div>
  );
}
export function QuestionSolutionFields({
  solution,
  change,
  answerIds,
}: {
  solution: QuestionSolution;
  change: (value: QuestionSolution) => void;
  answerIds?: readonly string[];
}) {
  const { t, label } = useI18n();
  let content: ReactNode;
  switch (solution.format) {
    case "MULTIPLE_CHOICE":
    case "MULTIPLE_SELECT": {
      const multi = solution.format === "MULTIPLE_SELECT";
      const update = (options: typeof solution.options) =>
        change({ ...solution, options });
      content = (
        <>
          {solution.options.map((option, index) => (
            <fieldset className="question-option" key={index}>
              <legend>
                {t("Antwort")} {index + 1}
              </legend>
              {answerIds && <code>{answerIds[index]}</code>}
              {field(
                t("Antworttext {n}", { n: index + 1 }),
                option.text,
                (text) =>
                  update(
                    changeAt(solution.options, index, { ...option, text }),
                  ),
              )}
              <label className="question-check">
                <input
                  type={multi ? "checkbox" : "radio"}
                  name={multi ? undefined : "correctChoice"}
                  checked={option.correct}
                  disabled={!!answerIds}
                  onChange={(event) => {
                    const checked = event.target.checked;
                    update(
                      solution.options.map((row, i) => ({
                        ...row,
                        correct: multi
                          ? i === index
                            ? checked
                            : row.correct
                          : i === index,
                      })),
                    );
                  }}
                />
                {t("Richtig")}
              </label>
              {field(
                "Antworterklärung (optional)",
                option.explanation ?? "",
                (explanation) =>
                  update(
                    changeAt(solution.options, index, {
                      ...option,
                      explanation: explanation || undefined,
                    }),
                  ),
              )}
              {lines(
                "Alternative Formulierungen (eine pro Zeile)",
                option.alternatives ?? [],
                (alternatives) =>
                  update(
                    changeAt(solution.options, index, {
                      ...option,
                      alternatives,
                    }),
                  ),
              )}
              {!answerIds &&
                rowActions(solution.options, index, update, multi ? 3 : 2, t)}
            </fieldset>
          ))}
          <button
            type="button"
            disabled={!!answerIds || solution.options.length >= 6}
            onClick={() =>
              update([...solution.options, { text: "", correct: false }])
            }
          >
            {t("Antwort hinzufügen")}
          </button>
        </>
      );
      break;
    }
    case "TRUE_FALSE":
      content = (
        <label>
          {t("Lösung")}
          <select
            value={String(solution.answer)}
            onChange={(event) =>
              change({ ...solution, answer: event.target.value === "true" })
            }
          >
            <option value="true">{t("Wahr")}</option>
            <option value="false">{t("Falsch")}</option>
          </select>
        </label>
      );
      break;
    case "FREE_TEXT":
      content = (
        <>
          {lines(
            "Zulässige Antworten (eine pro Zeile)",
            solution.answers,
            (answers) => change({ ...solution, answers }),
          )}
          {flag(
            "Gross- und Kleinschreibung beachten",
            solution.caseSensitive,
            (caseSensitive) => change({ ...solution, caseSensitive }),
          )}
          {flag(
            "Umlautvarianten zulassen",
            solution.foldUmlauts,
            (foldUmlauts) => change({ ...solution, foldUmlauts }),
          )}
          {flag(
            "Satzzeichen ignorieren",
            solution.ignorePunctuation,
            (ignorePunctuation) => change({ ...solution, ignorePunctuation }),
          )}
        </>
      );
      break;
    case "NUMBER":
    case "ESTIMATE":
      content = (
        <>
          {field(
            "Zahlenwert",
            solution.value,
            (value) => change({ ...solution, value: number(value) }),
            "number",
          )}
          {field("Einheit", solution.unit, (unit) =>
            change({ ...solution, unit }),
          )}
          {flag("Einheit erforderlich", solution.requireUnit, (requireUnit) =>
            change({ ...solution, requireUnit }),
          )}
          {field(
            "Dezimalstellen",
            solution.decimals,
            (decimals) => change({ ...solution, decimals: number(decimals) }),
            "number",
          )}
          {field(
            "Absolute Toleranz",
            solution.absoluteTolerance,
            (absoluteTolerance) =>
              change({
                ...solution,
                absoluteTolerance: number(absoluteTolerance),
              }),
            "number",
          )}
          {field(
            "Relative Toleranz (0 bis 1)",
            solution.relativeTolerance,
            (relativeTolerance) =>
              change({
                ...solution,
                relativeTolerance: number(relativeTolerance),
              }),
            "number",
          )}
          {flag("Wertebereich festlegen", Boolean(solution.range), (enabled) =>
            change({
              ...solution,
              range: enabled ? [solution.value, solution.value] : undefined,
            }),
          )}
          {solution.range && (
            <>
              {field(
                "Minimum",
                solution.range[0],
                (start) =>
                  change({
                    ...solution,
                    range: [number(start), solution.range?.[1] ?? 0],
                  }),
                "number",
              )}
              {field(
                "Maximum",
                solution.range[1],
                (end) =>
                  change({
                    ...solution,
                    range: [solution.range?.[0] ?? 0, number(end)],
                  }),
                "number",
              )}
            </>
          )}
        </>
      );
      break;
    case "ORDER": {
      const update = (items: string[]) => change({ ...solution, items });
      content = (
        <>
          {solution.items.map((item, index) => (
            <div className="question-item" key={index}>
              {field(t("Element {n}", { n: index + 1 }), item, (value) =>
                update(changeAt(solution.items, index, value)),
              )}
              {rowActions(solution.items, index, update, 2, t)}
            </div>
          ))}
          <button
            type="button"
            disabled={solution.items.length >= 10}
            onClick={() => update([...solution.items, ""])}
          >
            {t("Element hinzufügen")}
          </button>
        </>
      );
      break;
    }
    case "MATCHING":
      content = (
        <>
          {(["left", "right"] as const).map((side) => (
            <fieldset key={side}>
              <legend>
                {side === "left" ? t("Linke Begriffe") : t("Rechte Begriffe")}
              </legend>
              {solution[side].map((item, index) => (
                <div className="question-item" key={item.id}>
                  {field(item.id, item.text, (text) =>
                    change({
                      ...solution,
                      [side]: changeAt(solution[side], index, {
                        ...item,
                        text,
                      }),
                    }),
                  )}
                  <button
                    type="button"
                    disabled={solution[side].length <= 2}
                    onClick={() =>
                      change({
                        ...solution,
                        [side]: solution[side].filter((i) => i.id !== item.id),
                        pairs: solution.pairs.filter(
                          (pair) => !pair.includes(item.id),
                        ),
                      })
                    }
                  >
                    {t("Entfernen")}
                  </button>
                </div>
              ))}
              <button
                type="button"
                disabled={solution[side].length >= (side === "left" ? 8 : 10)}
                onClick={() =>
                  change({
                    ...solution,
                    [side]: [
                      ...solution[side],
                      {
                        id: side + "-" + crypto.randomUUID().slice(0, 8),
                        text: "",
                      },
                    ],
                  })
                }
              >
                {t("Begriff hinzufügen")}
              </button>
            </fieldset>
          ))}
          {solution.left.map((left) => (
            <label key={left.id}>
              {t("Zuordnung für")} {left.text || left.id}
              <select
                value={
                  solution.pairs.find((pair) => pair[0] === left.id)?.[1] ?? ""
                }
                onChange={(event) =>
                  change({
                    ...solution,
                    pairs: [
                      ...solution.pairs.filter((pair) => pair[0] !== left.id),
                      [left.id, event.target.value],
                    ],
                  })
                }
              >
                <option value="">{t("Auswählen")}</option>
                {solution.right.map((right) => (
                  <option key={right.id} value={right.id}>
                    {right.text || right.id}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </>
      );
      break;
    case "CLOZE":
      content = (
        <>
          <QuestionTextarea
            label={t("Ausgangstext mit Lücken wie {a}")}
            value={solution.template}
            onChange={(event) =>
              change({ ...solution, template: event.target.value })
            }
          />
          {solution.gaps.map((gap, index) => (
            <fieldset key={index}>
              <legend>
                {t("Lücke")} {index + 1}
              </legend>
              {field("Lücken-ID", gap.id, (id) =>
                change({
                  ...solution,
                  gaps: changeAt(solution.gaps, index, { ...gap, id }),
                }),
              )}
              {lines("Richtige Antworten", gap.answers, (answers) =>
                change({
                  ...solution,
                  gaps: changeAt(solution.gaps, index, { ...gap, answers }),
                }),
              )}
              {lines("Optionale Auswahl", gap.choices ?? [], (choices) =>
                change({
                  ...solution,
                  gaps: changeAt(solution.gaps, index, { ...gap, choices }),
                }),
              )}
              <button
                type="button"
                disabled={solution.gaps.length <= 1}
                onClick={() =>
                  change({
                    ...solution,
                    gaps: solution.gaps.filter((_, i) => i !== index),
                  })
                }
              >
                {t("Lücke entfernen")}
              </button>
            </fieldset>
          ))}
          <button
            type="button"
            disabled={solution.gaps.length >= 8}
            onClick={() =>
              change({
                ...solution,
                gaps: [
                  ...solution.gaps,
                  { id: "luecke" + (solution.gaps.length + 1), answers: [] },
                ],
              })
            }
          >
            {t("Lücke hinzufügen")}
          </button>
        </>
      );
      break;
    case "TIMELINE": {
      const update = (events: typeof solution.events) =>
        change({ ...solution, events });
      content = (
        <>
          {solution.events.map((event, index) => {
            const edit = (values: Partial<typeof event>) =>
              update(changeAt(solution.events, index, { ...event, ...values }));
            return (
              <fieldset key={index}>
                <legend>
                  {t("Ereignis")} {index + 1}
                </legend>
                {field("Ereignis", event.text, (text) => edit({ text }))}
                {field(
                  "Jahr (vor Christus negativ)",
                  event.year,
                  (year) => edit({ year: number(year) }),
                  "number",
                )}
                {field(
                  "Endjahr (optional)",
                  event.endYear ?? "",
                  (endYear) =>
                    edit({
                      endYear: endYear === "" ? undefined : number(endYear),
                    }),
                  "number",
                )}
                <label>
                  {t("Datierung")}
                  <select
                    value={event.precision}
                    onChange={(e) =>
                      edit({
                        precision: e.target.value as typeof event.precision,
                      })
                    }
                  >
                    <option value="EXACT">{t("Exakt")}</option>
                    <option value="APPROXIMATE">{t("Ungefähr")}</option>
                    <option value="DISPUTED">{t("Umstritten")}</option>
                  </select>
                </label>
                {field(
                  "Genaues Datum (optional)",
                  event.date ?? "",
                  (date) => edit({ date: date || undefined }),
                  "date",
                )}
                {field(
                  "Toleranz in Jahren",
                  event.tolerance ?? "",
                  (tolerance) =>
                    edit({
                      tolerance:
                        tolerance === "" ? undefined : number(tolerance),
                    }),
                  "number",
                )}
                {rowActions(solution.events, index, update, 2, t)}
              </fieldset>
            );
          })}
          <button
            type="button"
            disabled={solution.events.length >= 10}
            onClick={() =>
              update([
                ...solution.events,
                { text: "", year: 0, precision: "APPROXIMATE" },
              ])
            }
          >
            {t("Ereignis hinzufügen")}
          </button>
        </>
      );
      break;
    }
    case "MAP":
      content = (
        <>
          {field(
            "Breitengrad",
            solution.latitude,
            (latitude) => change({ ...solution, latitude: number(latitude) }),
            "number",
          )}
          {field(
            "Längengrad",
            solution.longitude,
            (longitude) =>
              change({ ...solution, longitude: number(longitude) }),
            "number",
          )}
          {field(
            "Radius (km)",
            solution.radiusKm,
            (radiusKm) => change({ ...solution, radiusKm: number(radiusKm) }),
            "number",
          )}
          {field("Zielregion", solution.region, (region) =>
            change({ ...solution, region }),
          )}
        </>
      );
      break;
    default:
      content = (
        <>
          {Object.entries(solution.asset).map(([key, value]) => (
            <div key={key}>
              {field(
                {
                  id: "Medien-ID",
                  description: "Beschreibung",
                  altText: "Alternativtext",
                  license: "Lizenz",
                  credit: "Urheber",
                  source: "Herkunft",
                }[key] ?? key,
                value,
                (entry) =>
                  change({
                    ...solution,
                    asset: { ...solution.asset, [key]: entry },
                  }),
              )}
            </div>
          ))}
          {solution.format === "HOTSPOT" ? (
            <>
              {(["x", "y", "radius"] as const).map((key) => (
                <div key={key}>
                  {field(
                    key,
                    solution[key],
                    (value) => change({ ...solution, [key]: number(value) }),
                    "number",
                  )}
                </div>
              ))}
            </>
          ) : (
            lines("Zulässige Antworten", solution.answers, (answers) =>
              change({ ...solution, answers }),
            )
          )}
        </>
      );
  }
  return (
    <fieldset className="question-panel">
      <legend>{t("Lösungsdefinition")}</legend>
      <label>
        {t("Fragetyp")}
        <select
          value={solution.format}
          disabled={!!answerIds}
          onChange={(event) =>
            change(blankSolution(event.target.value as QuestionFormat))
          }
        >
          {Object.entries(questionFormats).map(([key, [name, supported]]) => (
            <option key={key} value={key}>
              {label(name)}
              {supported ? "" : t(" (vorbereitet)")}
            </option>
          ))}
        </select>
      </label>
      <div className="question-fields" key={solution.format}>
        {content}
      </div>
    </fieldset>
  );
}
