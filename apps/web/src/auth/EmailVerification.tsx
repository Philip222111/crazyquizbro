import { useState, useEffect } from "react";
import { ArrowLeft, Check, Clock, Mail, RefreshCw } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useI18n } from "../i18n/LanguageProvider";
import { ApiClientError } from "../api-client";
import { PasswordFields, useAuthAction, formValues } from "./AuthFields";
import { CodeField } from "./ProofFields";
import { authApi } from "./auth-api";
import { useAuth } from "./AuthProvider";

export function EmailVerification({
  initial,
  sent,
  loginPath,
}: {
  initial: string;
  sent: boolean;
  loginPath: string;
}) {
  const { t } = useI18n();
  const auth = useAuth();
  const navigate = useNavigate();
  const action = useAuthAction();
  const [email, setEmail] = useState(initial);
  const [editing, setEditing] = useState(false);
  const [notice, setNotice] = useState(false);
  const [until, setUntil] = useState(() => (sent ? Date.now() + 60000 : 0));
  const [now, setNow] = useState(Date.now);
  const remaining = Math.max(0, Math.ceil((until - now) / 1000));
  useEffect(() => {
    if (!until) return;
    const timer = setInterval(() => {
      setNow(Date.now());
      if (Date.now() >= until) clearInterval(timer);
    }, 1000);
    return () => clearInterval(timer);
  }, [until]);
  return (
    <form
      className="auth-fields auth-verify"
      aria-busy={action.pending}
      onSubmit={(event) => {
        const get = formValues(event);
        const resend =
          (event.nativeEvent as SubmitEvent).submitter?.getAttribute(
            "value",
          ) === "resend";
        const form = event.currentTarget;
        setNotice(false);
        void action.run(async () => {
          const address = email.trim();
          if (resend || editing) {
            const newEmail = editing ? get("newEmail").trim() : address;
            if (editing)
              await authApi.action("correct-email", {
                email: address,
                newEmail,
                password: get("password"),
              });
            else
              await authApi.action("resend-verification", { email: address });
            setEmail(newEmail);
            setEditing(false);
            setNotice(true);
            setNow(Date.now());
            setUntil(Date.now() + 60000);
            const input = form.elements.namedItem(
              "code",
            ) as HTMLInputElement | null;
            if (input) {
              input.value = "";
              input.focus();
            }
            return;
          }
          try {
            await authApi.action("verify-email", {
              email: address,
              code: get("code"),
            });
          } catch (error) {
            if (
              error instanceof ApiClientError &&
              error.code === "INVALID_AUTH_TOKEN"
            )
              throw new Error(
                "Der Code ist ungültig oder abgelaufen. Fordere bei Bedarf einen neuen an.",
              );
            throw error;
          }
          auth.emailHint.current = address;
          void navigate(loginPath, {
            replace: true,
            state: { verified: true },
          });
        });
      }}
    >
      <label>
        {t("E-Mail-Adresse")}
        <span className="auth-entry">
          <Mail size={19} aria-hidden />
          <input
            placeholder={t("E-Mail-Adresse")}
            type="email"
            name="email"
            autoComplete="email"
            autoFocus={!initial}
            maxLength={254}
            required
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setNotice(false);
            }}
          />
        </span>
      </label>
      {editing ? (
        <>
          <label>
            {t("Neue E-Mail-Adresse")}
            <input
              type="email"
              name="newEmail"
              autoFocus
              autoComplete="off"
              maxLength={254}
              required
            />
          </label>
          <PasswordFields current />
        </>
      ) : (
        <>
          <div className="email-code">
            <CodeField focus={!!initial} label={t("E-Mail-Code")} />
            <span className="code-cells" aria-hidden>
              {Array.from({ length: 6 }, (_, i) => (
                <span key={i} />
              ))}
            </span>
          </div>
          <small className="auth-validity">
            <Clock size={16} aria-hidden />
            {t("Der sechsstellige Code gilt 10 Minuten.")}
          </small>
        </>
      )}
      {notice && (
        <p role="status">
          {t(
            "Prüfe dein Postfach. Bei einer offenen Registrierung erhältst du einen neuen Code.",
          )}
        </p>
      )}
      {action.error && <p role="alert">{action.error}</p>}
      <button
        type="submit"
        className="ds-button ds-button--primary"
        disabled={action.pending}
      >
        {!action.pending && <Check size={20} aria-hidden />}
        {action.pending
          ? t("Wird verarbeitet …")
          : editing
            ? t("E-Mail korrigieren")
            : t("E-Mail-Adresse bestätigen")}
      </button>
      {!editing && (
        <button
          formNoValidate
          type="submit"
          value="resend"
          className="ds-button ds-button--outline"
          onClick={(event) => {
            const input = event.currentTarget.form?.elements.namedItem(
              "email",
            ) as HTMLInputElement;
            if (!input.reportValidity()) event.preventDefault();
          }}
          disabled={action.pending || remaining > 0}
        >
          <RefreshCw size={16} aria-hidden />
          {t("Code erneut senden")}
          {remaining > 0 ? " · " + remaining + " s" : ""}
        </button>
      )}
      <button
        type="button"
        className="ds-button ds-button--outline"
        disabled={action.pending}
        onClick={() => {
          setEditing(!editing);
          setNotice(false);
        }}
      >
        {editing ? t("Zurück") : t("E-Mail korrigieren")}
      </button>
      <div className="auth-foot">
        <Link to={loginPath}>
          <ArrowLeft size={18} aria-hidden />
          {t("Zur Anmeldung")}
        </Link>
      </div>
    </form>
  );
}
