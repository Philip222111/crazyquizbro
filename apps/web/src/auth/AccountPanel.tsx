import { KeyRound, LogIn, UserRound, UserRoundPlus } from "lucide-react";
import { useI18n } from "../i18n/LanguageProvider";
import { lazy, Suspense, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { allowed, type AuthSession } from "@mindclash/shared";
import { useAuth } from "./AuthProvider";
import { IdentitySettings } from "./IdentitySettings";
import { authApi } from "./auth-api";
import { usePlayer } from "../profiles/PlayerProvider";
import {
  checkPassword,
  expiredSession,
  formValues,
  PasswordFields,
  useAuthAction,
} from "./AuthFields";
import "./auth.css";

const NameModeration = lazy(() => import("../moderation/NameModeration"));

export function AccountPanel() {
  const { t } = useI18n();
  const auth = useAuth();
  if (auth.state.status === "initializing")
    return <p role="status">{t("Sitzung wird geprüft …")}</p>;
  if (auth.state.status === "error")
    return (
      <div role="alert">
        <p>{t("Die Sitzung konnte nicht geprüft werden.")}</p>
        <button
          type="button"
          className="ds-button ds-button--outline"
          onClick={() => void auth.refresh()}
        >
          {t("Erneut prüfen")}
        </button>
      </div>
    );
  if (auth.state.status === "guest")
    return (
      <div className="settings-guest">
        <UserRound aria-hidden size={56} />
        <h3>{t("Kontodaten verwalten")}</h3>
        <p>
          {t(
            "Für die Kontoeinstellungen ist eine gültige Anmeldung erforderlich.",
          )}
        </p>
        <div className="ds-actions">
          <Link
            className="ds-button ds-button--primary"
            to={
              "/login?weiter=" + encodeURIComponent("/settings?bereich=Konto")
            }
          >
            <LogIn size={18} aria-hidden />
            {t("Anmelden")}
          </Link>
          <Link className="ds-button ds-button--outline" to="/register">
            <UserRoundPlus size={18} aria-hidden />
            {t("Konto erstellen")}
          </Link>
        </div>
      </div>
    );
  return (
    <AccountSecurity key={auth.state.user.id} account={auth.state.user.id} />
  );
}

function AccountSecurity({ account }: { account: string }) {
  const { label: localizedMessage, t, locale } = useI18n();
  const { refresh, signedOut, state } = useAuth();
  const { profile } = usePlayer();
  const navigate = useNavigate();
  const [sessions, setSessions] = useState<AuthSession[]>();
  const [revision, setRevision] = useState(0);
  const [loadError, setLoadError] = useState(false);
  const action = useAuthAction();
  useEffect(() => {
    const controller = new AbortController();
    void authApi.sessions(account, controller.signal).then(
      (rows) => {
        if (controller.signal.aborted) return;
        setLoadError(false);
        setSessions(rows);
      },
      (error: unknown) => {
        if (controller.signal.aborted) return;
        setSessions(undefined);
        if (expiredSession(error)) void refresh();
        else setLoadError(true);
      },
    );
    return () => controller.abort();
  }, [account, revision, refresh]);

  function endSession(kind: "one" | "all" | "others", session?: AuthSession) {
    void action.run(async () => {
      if (session) await authApi.revoke(account, session.id);
      else
        await authApi.accountAction(
          account,
          kind === "all" ? "logout-all" : "logout-others",
        );
      if (session?.current || kind === "all") signedOut();
      else setRevision((value) => value + 1);
    });
  }

  return (
    <div className="auth-fields">
      {profile && <IdentitySettings profile={profile} />}
      {state.status === "authenticated" &&
        allowed(state.user.role, "moderation.manage") && (
          <Suspense fallback={<p role="status">{t("Wird geladen …")}</p>}>
            <NameModeration
              key={state.user.role}
              owner={account}
              admin={state.user.role === "ADMIN"}
            />
          </Suspense>
        )}
      <h3>{t("Passwort ändern")}</h3>
      <form
        className="auth-fields account-password"
        onSubmit={(event) => {
          const get = formValues(event);
          void action.run(async () => {
            await authApi.accountAction(account, "change-password", {
              currentPassword: get("currentPassword"),
              ...checkPassword(get),
            });
            signedOut();
            void navigate("/login", {
              replace: true,
              state: { passwordChanged: true },
            });
          });
        }}
      >
        <label>
          {t("Aktuelles Passwort")}
          <input
            type="password"
            name="currentPassword"
            autoComplete="current-password"
            required
            maxLength={128}
          />
        </label>
        <PasswordFields confirmation />
        <p>{t("Nach der Änderung werden alle Sitzungen beendet.")}</p>
        <button
          className="ds-button ds-button--primary"
          disabled={action.pending}
        >
          <KeyRound size={18} aria-hidden />
          {t("Passwort ändern")}
        </button>
      </form>
      <h3>{t("Aktive Sitzungen")}</h3>
      {loadError ? (
        <div role="alert">
          {t("Die Sitzungen konnten nicht geladen werden.")}{" "}
          <button onClick={() => setRevision((value) => value + 1)}>
            {t("Erneut prüfen")}
          </button>
        </div>
      ) : sessions ? (
        <ul className="auth-session-list">
          {sessions.map((session) => (
            <li key={session.id}>
              <strong>
                {session.current ? t("Diese Sitzung") : t("Weitere Sitzung")}
              </strong>
              <p>
                {t("Erstellt")}{" "}
                {new Date(session.createdAt).toLocaleString(locale)}{" "}
                {t("· Zuletzt aktiv")}{" "}
                {new Date(session.lastSeenAt).toLocaleString(locale)}
              </p>
              <button
                type="button"
                className="ds-button ds-button--outline"
                disabled={action.pending}
                onClick={() => endSession("one", session)}
              >
                {session.current
                  ? t("Diese Sitzung beenden")
                  : t("Sitzung beenden")}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p role="status">{t("Sitzungen werden geladen …")}</p>
      )}
      <div className="auth-links">
        <button
          type="button"
          className="ds-button ds-button--outline"
          disabled={
            action.pending || !sessions?.some((session) => !session.current)
          }
          onClick={() => endSession("others")}
        >
          {t("Alle anderen Sitzungen beenden")}
        </button>
        <button
          type="button"
          className="ds-button ds-button--danger ds-button--sm"
          disabled={action.pending}
          onClick={() => endSession("all")}
        >
          {t("Alle Sitzungen beenden")}
        </button>
      </div>
      {action.error && <p role="alert">{localizedMessage(action.error)}</p>}
    </div>
  );
}
