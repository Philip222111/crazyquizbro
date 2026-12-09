import { editorialLabel } from "../editorial-labels";
import { Link } from "react-router-dom";
import { useI18n } from "../../i18n/LanguageProvider";
import { nativeNames } from "../../i18n/messages";
import { base, type QuestionInfo } from "./QuestionEditor";

export function TranslationStatus({ row }: { row: QuestionInfo }) {
  const { label } = useI18n();
  const meta = row.editorial?.international;
  return (
    <section className="admin-panel">
      <h2>{label("Sprachversionen")}</h2>
      {meta && (
        <dl>
          <dt>{label("Kanonische Frage")}</dt>
          <dd>{meta.canonicalId}</dd>
          <dt>{label("Sprachspezifisch")}</dt>
          <dd>{label(meta.languageSpecific ? "Ja" : "Nein")}</dd>
          <dt>{label("Herkunft")}</dt>
          <dd>
            {meta.provenance.source} · {meta.provenance.reference} ·{" "}
            {meta.provenance.version}
          </dd>
          <dt>{label("Lizenz")}</dt>
          <dd>{meta.provenance.license}</dd>
        </dl>
      )}
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              {[
                "Sprache",
                "Status",
                "Quellenprüfung",
                "Veröffentlichung",
                "Spielbar",
              ].map((key) => (
                <th key={key} scope="col">
                  {label(key)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {row.languageVersions.map((v) => (
              <tr key={v.language}>
                <th scope="row">
                  {v.id ? (
                    <Link to={base + "/" + v.id}>
                      {nativeNames[v.language]}
                    </Link>
                  ) : (
                    nativeNames[v.language]
                  )}
                </th>
                <td>
                  {v.status
                    ? editorialLabel(v.status, label) + " · v" + v.version
                    : label("Fehlt")}
                </td>
                <td>
                  {v.id ? label(v.sourcesChecked ? "Geprüft" : "Offen") : "—"}
                </td>
                <td>{v.publishedVersion ? "v" + v.publishedVersion : "—"}</td>
                <td>{label(v.playable ? "Ja" : "Nein")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
