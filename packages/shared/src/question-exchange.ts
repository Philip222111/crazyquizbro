import { questionDraftSchema, type QuestionDraft } from "./questions.js";
const header = [
  "categoryId",
  "language",
  "difficulty",
  "text",
  "explanation",
  "timeLimit",
  "correct",
  "option1",
  "option2",
  "option3",
  "option4",
  "option5",
  "option6",
  "sourceTitle",
  "sourceUrl",
  "accessed",
];
export const questionExchangeLimit = 20;
export const soloDecisionLimit = 25;
export const questionExchangeBytes = 28000;

// RFC 4180 quoting with LF or CRLF. A fixed header keeps external field names out of the internal schema.
function csvRows(input: string) {
  const rows: string[][] = [];
  let row: string[] = [];
  let value = "";
  let state: "field" | "quoted" | "closed" = "field";
  for (let i = 0; i < input.length; i++) {
    const character = input[i];
    if (state === "quoted") {
      if (character === '"') {
        if (input[i + 1] === '"') {
          value += '"';
          i++;
        } else state = "closed";
      } else value += character;
      continue;
    }
    if (character === "," || character === "\n" || character === "\r") {
      row.push(value);
      value = "";
      state = "field";
      if (character !== ",") {
        if (character === "\r" && input[i + 1] === "\n") i++;
        if (row.some(Boolean)) rows.push(row);
        row = [];
      }
      if (rows.length > questionExchangeLimit + 1)
        throw new Error("Maximal 20 Fragen pro Import.");
    } else if (character === '"' && state === "field" && !value)
      state = "quoted";
    else if (character === '"' || state === "closed")
      throw new Error("Ungültige CSV-Anführungszeichen.");
    else value += character;
  }
  if (state === "quoted") throw new Error("CSV-Feld wurde nicht geschlossen.");
  row.push(value);
  if (row.some(Boolean)) rows.push(row);
  return rows;
}
export function readQuestionExchange(input: string, format: "csv" | "json") {
  if (new TextEncoder().encode(input).length > questionExchangeBytes)
    throw new Error("Datei zu gross. Maximal 28 kB.");
  if (format === "json") {
    const parsed: unknown = JSON.parse(input);
    if (
      !parsed ||
      typeof parsed !== "object" ||
      !("schemaVersion" in parsed) ||
      parsed.schemaVersion !== 1 ||
      !("questions" in parsed) ||
      !Array.isArray(parsed.questions) ||
      parsed.questions.length === 0 ||
      parsed.questions.length > questionExchangeLimit
    )
      throw new Error(
        "Austauschformat Version 1 mit 1 bis 20 Fragen erwartet.",
      );
    return { schemaVersion: 1, questions: parsed.questions as unknown[] };
  }
  const [heading, ...rows] = csvRows(input.replace(/^\uFEFF/, ""));
  if (heading?.join(",") !== header.join(",") || !rows.length)
    throw new Error("Die CSV-Kopfzeile entspricht nicht der Vorlage.");
  if (rows.length > questionExchangeLimit)
    throw new Error("Maximal 20 Fragen pro Import.");
  return {
    schemaVersion: 1,
    questions: rows.map((row) => {
      if (row.length !== header.length) return null;
      const [
        categoryId,
        language,
        difficulty,
        text,
        explanation,
        seconds,
        correct,
        ...other
      ] = row;
      const choices = other
        .slice(0, 6)
        .map((text, index) => ({
          text,
          correct: index + 1 === Number(correct),
        }))
        .filter((option) => option.text);
      const [title, url, accessed] = other.slice(6);
      return {
        schemaVersion: 1,
        categoryId,
        language,
        difficulty,
        text,
        explanation,
        timeLimit: Number(seconds),
        hints: [],
        tags: [],
        notes: "",
        currency: null,
        translationOf: null,
        solution: { format: "MULTIPLE_CHOICE", options: choices },
        sources:
          title || url
            ? [
                {
                  title,
                  url,
                  accessed: accessed || undefined,
                  author: "",
                  description: "",
                  note: "",
                  status: "TO_CHECK",
                },
              ]
            : [],
      };
    }),
  };
}
const cell = (value: string | number) => {
  const text = String(value);
  const spreadsheetSafe = /^[\s\uFEFF]*[=+\-@]|^[\t\r\n]/u.test(text)
    ? "'" + text
    : text;
  return '"' + spreadsheetSafe.replaceAll('"', '""') + '"';
};
export function writeQuestionCsv(questions: QuestionDraft[]) {
  const rows = questions.flatMap((question) => {
    const data = questionDraftSchema.parse(question);
    if (data.solution.format !== "MULTIPLE_CHOICE") return [];
    const options = data.solution.options;
    const source = data.sources[0];
    return [
      [
        data.categoryId,
        data.language,
        data.difficulty,
        data.text,
        data.explanation,
        data.timeLimit,
        options.findIndex((option) => option.correct) + 1,
        ...Array.from({ length: 6 }, (_, index) => options[index]?.text ?? ""),
        source?.title ?? "",
        source?.url ?? "",
        source?.accessed ?? "",
      ],
    ];
  });
  return [header.join(","), ...rows.map((row) => row.map(cell).join(","))].join(
    "\r\n",
  );
}
