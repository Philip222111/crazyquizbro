import { useState } from "react";
import { useRead } from "../app/useRead";
import { Button, SearchInput, Select, TextInput } from "../components/ui";
import { useI18n } from "../i18n/LanguageProvider";
import { LoadStatus, PageControls, pageSize, type PanelProps } from "./common";
import { kinds, namesApi, type NameRule } from "./names-api";

export const ruleLabels = {
  PART: "Wortbestandteil",
  EXACT: "Vollständiger Name",
  COMBINATION: "Wortkombination",
  CONTEXT: "Kontextprüfung",
  RESERVED: "Reservierter Teamname",
  ALLOW: "Erlaubte Ausnahme",
} as const;

export function RuleList({ owner, revision, request }: PanelProps) {
  const { t } = useI18n();
  const [kind, setKind] = useState<NameRule["kind"]>("EXACT");
  const [input, setInput] = useState("");
  const [query, search] = useState("");
  const [page, go] = useState(1);
  const result = useRead(
    (signal) => namesApi.rules(owner, signal),
    owner + "/" + revision,
  );
  if (result.error || !result.value) return <LoadStatus {...result} />;

  const term = input.trim().replace(/ +/gu, " ");
  const valid =
    term.length >= 2 &&
    /^[\p{L}\p{N}]+(?: [\p{L}\p{N}]+){0,5}$/u.test(term) &&
    (kind !== "COMBINATION" || term.includes(" "));
  const match = query.trim().toLowerCase();
  const filtered = result.value.filter(
    (rule) =>
      rule.term.toLowerCase().includes(match) ||
      t(ruleLabels[rule.kind]).toLowerCase().includes(match),
  );
  const current = Math.min(
    page,
    Math.max(1, Math.ceil(filtered.length / pageSize)),
  );
  return (
    <section className="names-stack">
      <form
        className="names-stack names-case"
        onSubmit={(event) => {
          event.preventDefault();
          if (valid) request({ rule: { kind, term }, enabled: true });
        }}
      >
        <div className="names-cols">
          <Select
            label={t("Regeltyp")}
            value={kind}
            onChange={(event) => {
              const choice = kinds.find((key) => key === event.target.value);
              if (choice) setKind(choice);
            }}
          >
            {kinds.map((key) => (
              <option key={key} value={key}>
                {t(ruleLabels[key])}
              </option>
            ))}
          </Select>
          <TextInput
            label={t("Begriff")}
            required
            autoComplete="off"
            value={input}
            maxLength={64}
            onChange={(event) => setInput(event.target.value)}
          />
        </div>
        <p>
          {t(
            kind === "COMBINATION"
              ? "Gib zwei bis sechs Wörter mit Leerzeichen ein."
              : "2 bis 64 Zeichen. Erlaubt sind Buchstaben, Zahlen und Leerzeichen.",
          )}
        </p>
        <Button disabled={!valid} type="submit">
          {t("Begriff hinzufügen")}
        </Button>
      </form>
      <SearchInput
        label={t("Begriff oder Regeltyp suchen")}
        autoComplete="off"
        value={query}
        onChange={(event) => {
          search(event.target.value);
          go(1);
        }}
      />
      <PageControls
        page={current}
        go={go}
        total={filtered.length}
        reload={result.reload}
      />
      {!filtered.length && <p role="status">{t("Keine Einträge.")}</p>}
      <ul className="names-rules">
        {filtered
          .slice((current - 1) * pageSize, current * pageSize)
          .map((rule) => (
            <li key={rule.kind + ":" + rule.term} className="names-row">
              <div>
                <strong>
                  <bdi>{rule.term}</bdi>
                </strong>
                <small>{t(ruleLabels[rule.kind])}</small>
              </div>
              <Button
                variant="danger"
                aria-label={t("{title} entfernen", { title: rule.term })}
                onClick={() => request({ rule, enabled: false })}
              >
                {t("Entfernen")}
              </Button>
            </li>
          ))}
      </ul>
    </section>
  );
}
