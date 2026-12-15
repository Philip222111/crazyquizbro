import { useI18n } from "../i18n/LanguageProvider";
import "./puzzle-text.css";

// Each strip is one non-breaking, directionally isolated row. A cell always
// occupies the same space, including when the active font lacks the glyph.
export function PuzzleText({ text }: { text: string }) {
  const { t } = useI18n();
  if (!/[□■◆≺]/u.test(text)) return text;
  return text.split(/([□■]+|[◆≺])/u).map((run, index) => {
    if (index % 2 === 0) return run;
    const symbols = Array.from(run);
    const label = symbols
      .map((c) =>
        c === "■"
          ? t("Gefülltes Feld")
          : c === "□"
            ? t("Leeres Feld")
            : c === "◆"
              ? t("Raute als Platzhalter")
              : t("steht vor"),
      )
      .join(", ");
    return (
      <svg
        key={index}
        role="img"
        aria-label={label}
        className="puzzle-strip"
        viewBox={`0 0 ${symbols.length * 18} 18`}
        style={{ width: symbols.length * 1.06 + "em" }}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        {symbols.map((c, i) =>
          c === "◆" ? (
            <path key={i} fill="currentColor" d="M9 2 16 9 9 16 2 9Z" />
          ) : c === "≺" ? (
            <path key={i} d="M15 2Q11 7 3 9Q11 11 15 16" />
          ) : (
            <rect
              key={i}
              x={i * 18 + 2}
              y={2}
              width={14}
              height={14}
              rx={2.5}
              fill={c === "■" ? "currentColor" : "none"}
            />
          ),
        )}
      </svg>
    );
  });
}
