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
