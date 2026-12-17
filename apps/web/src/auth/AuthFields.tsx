import { useI18n } from "../i18n/LanguageProvider";
import { useId, useRef, useState, type FormEvent } from "react";
import { validNewPassword, passwordLimits } from "@mindclash/shared";
import { useAuth } from "./AuthProvider";
import { ApiClientError } from "../api-client";

export function useAuthAction() {
  const { refresh } = useAuth();
  const { label } = useI18n();
  const lock = useRef(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  async function run(action: () => Promise<unknown>) {
    if (lock.current) return;
    lock.current = true;
    setPending(true);
    setError("");
    try {
      await action();
    } catch (error) {
      if (error instanceof ApiClientError && error.code === "PROFILE_CHANGED")
        void refresh();
      setError(
        error instanceof Error
          ? error.message
          : "Die Aktion konnte nicht abgeschlossen werden.",
      );
    } finally {
      lock.current = false;
      setPending(false);
    }
  }
  return { pending, error: label(error), run };
}

export function formValues(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();
  const values = new FormData(event.currentTarget);
  return (name: string) => String(values.get(name) ?? "");
}

export function PasswordFields({
  current = false,
  confirmation = false,
}: {
  current?: boolean;
  confirmation?: boolean;
}) {
  const { t } = useI18n();
  const id = useId();
  const [shown, setShown] = useState(false);
  const [length, setLength] = useState(0);
  const autoComplete = current ? "current-password" : "new-password";
  return (
    <div className="auth-fields">
      <label htmlFor={id}>
        {current ? t("Passwort") : t("Neues Passwort")}
      </label>
      <div className="auth-password">
        <input
          id={id}
          name="password"
          type={shown ? "text" : "password"}
          autoComplete={autoComplete}
          required
          minLength={confirmation ? passwordLimits.min : undefined}
          maxLength={passwordLimits.max}
          aria-describedby={confirmation ? id + "-hint" : undefined}
          onChange={
            confirmation
              ? (event) => setLength(event.target.value.length)
              : undefined
          }
        />
        <button
          type="button"
          className="ds-button ds-button--outline"
          onClick={() => setShown(!shown)}
        >
          {shown ? t("Verbergen") : t("Anzeigen")}
        </button>
      </div>
      {confirmation && (
        <>
          <p id={id + "-hint"}>
            {t(
              "Mindestens {count} Zeichen. Eine lange Passphrase ist möglich.",
              { count: passwordLimits.min },
            )}
          </p>
          <output htmlFor={id}>
            {t("Passwortstärke")} ·{" "}
            {length < passwordLimits.min
              ? t("zu kurz")
              : length < 22
                ? t("ausreichende Länge")
                : t("lange Passphrase")}
          </output>
          <label htmlFor={id + "-confirm"}>{t("Passwort bestätigen")}</label>
          <input
            id={id + "-confirm"}
            name="confirmPassword"
            type={shown ? "text" : "password"}
            autoComplete="new-password"
            required
            minLength={passwordLimits.min}
            maxLength={passwordLimits.max}
          />
        </>
      )}
    </div>
  );
}

export function checkPassword(get: (name: string) => string) {
  const password = get("password"),
    confirmPassword = get("confirmPassword");
  if (password !== confirmPassword)
    throw new Error("Die beiden Passwörter stimmen nicht überein.");
  if (!validNewPassword(password))
    throw new Error("Wähle ein längeres, weniger vorhersehbares Passwort.");
  return { password, confirmPassword };
}

export const expiredSession = (error: unknown) =>
  error instanceof ApiClientError &&
  (error.code === "UNAUTHENTICATED" || error.code === "PROFILE_CHANGED");
