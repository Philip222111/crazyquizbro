import { Button } from "../components/ui";
import { useI18n } from "../i18n/LanguageProvider";
import type { Change } from "./names-api";

export type PanelProps = {
  owner: string;
  revision: number;
  request: (change: Change) => void;
};

export function LoadStatus({
  error,
  reload,
}: {
  error?: string;
  reload: () => void;
}) {
  const { t, label } = useI18n();
  return error ? (
    <p role="alert">
      {label(error)}{" "}
      <Button variant="outline" onClick={reload}>
        {t("Erneut laden")}
      </Button>
    </p>
  ) : (
    <p role="status">{t("Wird geladen …")}</p>
  );
}

export const pageSize = 20;
export function PageControls({
  page,
  total,
  go,
  reload,
}: {
  page: number;
  total: number;
  go: (page: number) => void;
  reload: () => void;
}) {
  const { t } = useI18n();
  const last = Math.max(1, Math.ceil(total / pageSize));
  return (
    <div className="names-row">
      <span>
        {t("Einträge insgesamt")} · {total}
      </span>
      {last > 1 || page > 1 ? (
        <>
          <Button
            variant="outline"
            disabled={page <= 1}
            onClick={() => go(page - 1)}
          >
            {t("Zurück")}
          </Button>
          <span>
            {t("Seite")} {page} / {last}
          </span>
          <Button
            variant="outline"
            disabled={page >= last}
            onClick={() => go(page + 1)}
          >
            {t("Weiter")}
          </Button>
        </>
      ) : null}
      <Button variant="ghost" onClick={reload}>
        {t("Erneut laden")}
      </Button>
    </div>
  );
}
