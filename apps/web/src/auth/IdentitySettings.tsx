import { useState } from "react";
import { Dialog } from "../components/ui";
import { Link } from "react-router-dom";
import { validUsername, type OwnProfile } from "@mindclash/shared";
import { useAuth } from "./AuthProvider";
import { authApi } from "./auth-api";
import { usePlayer } from "../profiles/PlayerProvider";
import { formValues, useAuthAction } from "./AuthFields";

export function IdentitySettings({ profile }: { profile: OwnProfile }) {
  const auth = useAuth();
  const player = usePlayer();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState("username");
  const [message, setMessage] = useState("");
  const action = useAuthAction();
  return (
    <section>
      <h3>Benutzername und E-Mail ändern</h3>
      <p>Aktueller Benutzername: {profile.username}</p>
      {profile.pendingEmail && (
        <p>Bestätigung ausstehend: {profile.pendingEmail}</p>
      )}
      {auth.state.status === "authenticated" &&
        auth.state.user.role !== "PLAYER" && (
          <p>
            <Link to="/admin">Zwei-Faktor-Sicherheit verwalten</Link>
          </p>
        )}
      <button
        type="button"
        className="ds-button ds-button--outline"
        onClick={() => {
          setOpen(true);
          setMessage("");
        }}
      >
        Kontodaten ändern
      </button>
      {message && <p role="status">{message}</p>}
      <Dialog
        open={open}
        title="Kontodaten ändern"
        close={() => {
          if (!action.pending) setOpen(false);
        }}
      >
        {open && (
          <form
            className="auth-fields"
            onSubmit={(event) => {
              const form = event.currentTarget;
              const get = formValues(event);
              void action.run(async () => {
                setMessage("");
                const value = get("value");
                if (mode === "username" && !validUsername(value))
                  throw new Error(
                    "Wähle einen gültigen, nicht reservierten Benutzernamen.",
                  );
                await authApi.changeIdentity(profile.id, {
                  password: get("password"),
                  ...(mode === "username"
                    ? { username: value }
                    : mode === "email"
                      ? { email: value }
                      : { resend: mode === "resend" }),
                });
                form.reset();
                setOpen(false);
                setMode("username");
                await auth.refresh();
                player.reload();
                setMessage(
                  mode === "username"
                    ? "Benutzername geändert."
                    : mode === "cancel"
                      ? "Anfrage abgebrochen."
                      : "Bestätigungslink gesendet. Die bisherige Adresse gilt bis zur Bestätigung.",
                );
              });
            }}
          >
            <label>
              Kontoänderung
              <select
                aria-label="Kontoänderung"
                value={mode}
                disabled={action.pending}
                onChange={(e) => {
                  setMode(e.target.value);
                  setMessage("");
                }}
              >
                <option value="username">Benutzername ändern</option>
                <option value="email">E-Mail-Adresse ändern</option>
                {profile.pendingEmail && (
                  <>
                    <option value="resend">Bestätigung erneut senden</option>
                    <option value="cancel">Änderung abbrechen</option>
                  </>
                )}
              </select>
            </label>
            {(mode === "username" || mode === "email") && (
              <label key={mode}>
                {mode === "email"
                  ? "Neue E-Mail-Adresse"
                  : "Neuer Benutzername"}
                <input
                  required
                  name="value"
                  autoComplete="off"
                  maxLength={mode === "email" ? 254 : 24}
                  type={mode === "email" ? "email" : "text"}
                />
              </label>
            )}
            <label>
              Mit aktuellem Passwort bestätigen
              <input
                required
                maxLength={128}
                type="password"
                name="password"
                autoComplete="current-password"
              />
            </label>
            <button
              className="ds-button ds-button--primary"
              disabled={action.pending}
            >
              {action.pending
                ? "Wird verarbeitet …"
                : "Kontoänderung bestätigen"}
            </button>
            {action.error && <p role="alert">{action.error}</p>}
          </form>
        )}
      </Dialog>
    </section>
  );
}
