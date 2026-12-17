import { useEffect, useState } from "react";
import type { AuthUser } from "@mindclash/shared";
import { useI18n } from "../i18n/LanguageProvider";
import { ApiClientError } from "../api-client";
import { useAuthAction, formValues } from "./AuthFields";
import { CodeField, SetupKey } from "./ProofFields";
import { authApi, type Challenge } from "./auth-api";

export function LoginFactor({
  step,
  back,
  success,
}: {
  step: Challenge;
  back: () => void;
  success: (user: AuthUser, codes?: string[]) => void;
}) {
  const { t } = useI18n();
  const [recovery, setRecovery] = useState(false);
  const [expired, setExpired] = useState(false);
  const action = useAuthAction();
  useEffect(() => {
    const timer = setTimeout(() => setExpired(true), 300000);
    return () => clearTimeout(timer);
  }, []);
  const setup = step.step === "setup";
  return (
    <section className="factor-panel auth-fields">
      <h2>
        {setup ? t("Authenticator einrichten") : t("Zweiten Faktor bestätigen")}
      </h2>
      {expired ? (
        <p role="alert">
          {t("Die Anmeldung ist abgelaufen. Melde dich erneut an.")}
        </p>
      ) : (
        <form
          className="auth-fields"
          aria-busy={action.pending}
          onSubmit={(event) => {
            const get = formValues(event);
            const input = event.currentTarget.elements.namedItem(
              "code",
            ) as HTMLInputElement;
            const code = get("code");
            input.value = "";
            void action.run(async () => {
              try {
                const result = await authApi.complete(step.challenge, code);
                success(result.user, result.recoveryCodes);
              } catch (error) {
                input.focus();
                if (error instanceof ApiClientError && error.status === 401)
                  throw new Error(
                    "Der Code wurde nicht akzeptiert. Prüfe die Uhrzeit oder melde dich erneut an.",
                  );
                throw error;
              }
            });
          }}
        >
          {setup && <SetupKey username={step.username} secret={step.secret} />}
          {recovery && (
            <p>
              {t(
                "Verwende einen deiner zehn Einmalcodes. Andere Sitzungen werden beendet.",
              )}
            </p>
          )}
          <CodeField
            key={String(recovery)}
            recovery={recovery}
            label={
              setup
                ? t("Erster Authenticator-Code")
                : recovery
                  ? t("Einmaliger Wiederherstellungscode")
                  : t("Authenticator-Code")
            }
          />
          {action.error && <p role="alert">{action.error}</p>}
          <button
            className="ds-button ds-button--primary"
            disabled={action.pending}
          >
            {action.pending ? t("Wird verarbeitet …") : t("Bestätigen")}
          </button>
          {!setup && (
            <button
              className="ds-button ds-button--outline"
              type="button"
              disabled={action.pending}
              onClick={() => setRecovery(!recovery)}
            >
              {recovery
                ? t("Authenticator-Code verwenden")
                : t("Wiederherstellungscode verwenden")}
            </button>
          )}
        </form>
      )}
      <button
        type="button"
        className="ds-button ds-button--outline"
        disabled={action.pending}
        onClick={back}
      >
        {t("Zur Anmeldung")}
      </button>
    </section>
  );
}
