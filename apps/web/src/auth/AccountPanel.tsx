import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { AuthSession } from "@mindclash/shared";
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

export function AccountPanel() {
  const auth = useAuth();
  if (auth.state.status === "initializing")
    return <p role="status">Sitzung wird geprüft …</p>;
  if (auth.state.status === "error")
    return (
      <div role="alert">
        <p>Die Sitzung konnte nicht geprüft werden.</p>
        <button
          type="button"
          className="ds-button ds-button--outline"
          onClick={() => void auth.refresh()}
        >
          Erneut prüfen
        </button>
      </div>
    );
  if (auth.state.status === "guest")
    return (
      <div>
        <p>
          Für die Kontoeinstellungen ist eine gültige Anmeldung erforderlich.
        </p>
        <Link
          to={"/login?weiter=" + encodeURIComponent("/settings?bereich=Konto")}
        >
          Anmelden
        </Link>
      </div>
    );
  return <AccountSecurity key={auth.state.user.id} />;
}

function AccountSecurity() {
  const { refresh, signedOut } = useAuth();
  const { profile } = usePlayer();
  const navigate = useNavigate();
  const [sessions, setSessions] = useState<AuthSession[]>();
  const [revision, setRevision] = useState(0);
  const [loadError, setLoadError] = useState(false);
  const action = useAuthAction();
  useEffect(() => {
    const controller = new AbortController();
    void authApi.sessions(controller.signal).then(
      (rows) => {
        setLoadError(false);
        setSessions(rows);
      },
      (error: unknown) => {
        if (controller.signal.aborted) return;
        if (expiredSession(error)) void refresh();
        else setLoadError(true);
      },
    );
    return () => controller.abort();
  }, [revision, refresh]);

  function endSession(kind: "one" | "all" | "others", session?: AuthSession) {
    void action.run(async () => {
      if (session) await authApi.revoke(session.id);
      else
        await authApi.action(kind === "all" ? "logout-all" : "logout-others");
      if (session?.current || kind === "all") signedOut();
      else setRevision((value) => value + 1);
    });
  }

  return (
    <div className="auth-fields">
      {profile && (
        <p>
          <strong>E-Mail-Adresse</strong> {profile.email} ·{" "}
          {profile.emailVerified ? "Verifiziert" : "Bestätigung offen"}
        </p>
      )}
      {profile && <IdentitySettings profile={profile} />}
      <h3>Passwort ändern</h3>
      <form
        className="auth-fields"
        onSubmit={(event) => {
          const get = formValues(event);
          void action.run(async () => {
            await authApi.action("change-password", {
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
          Aktuelles Passwort
          <input
            type="password"
            name="currentPassword"
            autoComplete="current-password"
            required
            maxLength={128}
          />
        </label>
        <PasswordFields confirmation />
        <p>Nach der Änderung werden alle Sitzungen beendet.</p>
        <button
          className="ds-button ds-button--primary"
          disabled={action.pending}
        >
          Passwort ändern
        </button>
      </form>
      <h3>Aktive Sitzungen</h3>
      {loadError ? (
        <div role="alert">
          Die Sitzungen konnten nicht geladen werden.{" "}
          <button onClick={() => setRevision((value) => value + 1)}>
            Erneut prüfen
          </button>
        </div>
      ) : sessions ? (
        <ul className="auth-session-list">
          {sessions.map((session) => (
            <li key={session.id}>
              <strong>
                {session.current ? "Diese Sitzung" : "Weitere Sitzung"}
              </strong>
              <p>
                Erstellt {new Date(session.createdAt).toLocaleString("de-CH")} ·
                Zuletzt aktiv{" "}
                {new Date(session.lastSeenAt).toLocaleString("de-CH")}
              </p>
              <button
                type="button"
                className="ds-button ds-button--outline"
                disabled={action.pending}
                onClick={() => endSession("one", session)}
              >
                {session.current ? "Diese Sitzung beenden" : "Sitzung beenden"}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p role="status">Sitzungen werden geladen …</p>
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
          Alle anderen Sitzungen beenden
        </button>
        <button
          type="button"
          className="ds-button ds-button--outline"
          disabled={action.pending}
          onClick={() => endSession("all")}
        >
          Alle Sitzungen beenden
        </button>
      </div>
      {action.error && <p role="alert">{action.error}</p>}
    </div>
  );
}
