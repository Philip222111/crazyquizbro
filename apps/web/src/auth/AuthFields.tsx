import { useI18n } from "../i18n/LanguageProvider";
import { useId, useRef, useState, type FormEvent } from "react";
import { validNewPassword, passwordLimits } from "@mindclash/shared";
import { Eye, EyeOff, LockKeyhole } from "lucide-react";
import { Link } from "react-router-dom";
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
  login = false,
  current = false,
  confirmation = false,
}: {
  login?: boolean;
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
      <div className="auth-password-label">
        <label htmlFor={id}>
          {current ? t("Passwort") : t("Neues Passwort")}
        </label>
        {confirmation && (
          <span className="auth-strength" aria-hidden>
            {[1, passwordLimits.min, 14, 22].map((threshold) => (
              <span key={threshold} data-active={length >= threshold} />
            ))}
          </span>
        )}
        {login && <Link to="/forgot-password">{t("Passwort vergessen")}</Link>}
      </div>
      <div className="auth-password">
        <LockKeyhole className="auth-lock" size={19} aria-hidden />
        <input
          id={id}
          name="password"
          type={shown ? "text" : "password"}
          placeholder={login ? t("Dein Passwort") : undefined}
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
          {shown ? (
            <EyeOff className="auth-eye" size={19} aria-hidden />
          ) : (
            <Eye className="auth-eye" size={19} aria-hidden />
          )}
          <span>{shown ? t("Verbergen") : t("Anzeigen")}</span>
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
          <span className="auth-entry">
            <LockKeyhole className="auth-lock" size={19} aria-hidden />
            <input
              id={id + "-confirm"}
              placeholder={t("Passwort bestätigen")}
              name="confirmPassword"
              type={shown ? "text" : "password"}
              autoComplete="new-password"
              required
              minLength={passwordLimits.min}
              maxLength={passwordLimits.max}
            />
          </span>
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
