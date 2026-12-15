import { useSearchParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { isLocale, type Locale } from "@mindclash/shared";
import type { CoreQuestionLanguages } from "@mindclash/shared/game";
import { Button } from "../components/ui";
import { useI18n } from "../i18n/LanguageProvider";
import { LanguageOption } from "../i18n/LanguageOption";
import { coreApi } from "./core-api";

const openTriviaCredit = { source: "Open Trivia DB", license: "CC BY-SA 4.0" };

export function OpenTriviaCredit({ language }: { language?: string }) {
  return (
    <small className="core-question-credit">
      {language && <>{language} · </>}
      <a href="https://opentdb.com/">{openTriviaCredit.source}</a> ·{" "}
      <a href="https://creativecommons.org/licenses/by-sa/4.0/">{openTriviaCredit.license}</a>
    </small>
  );
}

export function useQuestionLanguage(account: string, mode: keyof CoreQuestionLanguages, topicLocales?: Locale[]) {
  const { locale } = useI18n();
  const [params] = useSearchParams();
  const initial = mode === "training" && params.has("welt") ? params.get("sprache") : null;
  const [chosen, setChosen] = useState<Locale | undefined>(() => initial && isLocale(initial) ? initial : undefined);
  const [result, setResult] = useState<CoreQuestionLanguages | null>();
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    void coreApi.questionLanguages(account, controller.signal).then(
      (languages) => {
        if (!controller.signal.aborted) setResult(languages);
      },
      () => {
        if (!controller.signal.aborted) setResult(null);
      },
    );
    return () => controller.abort();
  }, [account, attempt]);

  const available = result?.[mode];
  const languages = topicLocales?.length ? topicLocales : available?.length ? available : [locale];
  const preference = chosen ?? locale;
  return {
    language: languages.includes(preference) ? preference : (languages[0] ?? locale),
    languages,
    checking: result === undefined,
    failed: result === null,
    setChosen,
    retry() {
      setResult(undefined);
      setAttempt((value) => value + 1);
    },
  };
}

export function QuestionLanguageField({ selection }: { selection: ReturnType<typeof useQuestionLanguage> }) {
  const { t } = useI18n();
  return (
    <div>
      <label>
        {t("Fragensprache")}
        <select
          className="language-picker"
          data-flag={selection.language}
          value={selection.language}
          disabled={selection.checking}
          onChange={({ target: { value } }) => {
            if (isLocale(value)) selection.setChosen(value);
          }}
        >
          {selection.languages.map((code) => (
            <LanguageOption key={code} code={code} />
          ))}
        </select>
      </label>
      {selection.language === "en" && !selection.checking && (
        <OpenTriviaCredit />
      )}
      {selection.failed && (
        <Button variant="outline" onClick={selection.retry}>
          {t("Erneut laden")}
        </Button>
      )}
    </div>
  );
}
