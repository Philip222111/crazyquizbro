import { BadgeCheck, Pencil, ShieldCheck } from "lucide-react";
import { useI18n } from "../i18n/LanguageProvider";
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Button, Dialog } from "../components/ui";
import type { OwnProfile } from "@mindclash/shared";
import { useAuth } from "./AuthProvider";
import { authApi } from "./auth-api";
import { usePlayer } from "../profiles/PlayerProvider";
import { formValues, useAuthAction } from "./AuthFields";
import { FactorSettings } from "./FactorSettings";

export function IdentitySettings({ profile }: { profile: OwnProfile }) {
  const { label: localizedMessage, t, label: localized } = useI18n();
  const auth = useAuth();
  const player = usePlayer();
  const [params, setParams] = useSearchParams();
  const requested =
    params.get("name") === "1" &&
    auth.state.status === "authenticated" &&
    (auth.state.user.nameChange === "BOTH" ||
      auth.state.user.nameChange === "USERNAME");
  const [manual, setManual] = useState(false);
  const open = requested || manual;
  const [factorOpen, setFactorOpen] = useState(false);
  const [mode, setMode] = useState("username");
  const [message, setMessage] = useState("");
  const action = useAuthAction();
  function closeEditor() {
    setManual(false);
    setMode("username");
    if (requested) {
      const next = new URLSearchParams(params);
      next.delete("name");
      setParams(next, { replace: true });
    }
  }
  return (
    <section className="account-identity">
      <div>
        <h3>{t("Benutzername und E-Mail ändern")}</h3>
        <p>
          {t("Aktueller Benutzername:")} {profile.username}
        </p>
        <p>
          <strong>{t("E-Mail-Adresse")}</strong> {profile.email} ·{" "}
          {profile.emailVerified ? (
            <span className="account-verified">
              <BadgeCheck size={16} aria-hidden />
              {t("Verifiziert")}
            </span>
          ) : (
            t("Bestätigung offen")
          )}
        </p>
        {profile.pendingEmail && (
          <p>
            {t("Bestätigung ausstehend:")} {profile.pendingEmail}
          </p>
        )}
      </div>
      {auth.state.status === "authenticated" && (
        <>
          <Button
            variant="outline"
            className="ds-button--sm"
            onClick={() => setFactorOpen(true)}
          >
            <ShieldCheck size={16} aria-hidden />
            {t("Zwei-Faktor-Sicherheit verwalten")}
          </Button>
          <Dialog
            open={factorOpen}
            title={t("Zwei-Faktor-Sicherheit")}
            close={() => setFactorOpen(false)}
          >
            {factorOpen && (
              <FactorSettings
                key={auth.state.user.id}
                owner={auth.state.user.id}
                username={profile.username}
              />
            )}
          </Dialog>
        </>
      )}
      <button
        type="button"
        className="ds-button ds-button--outline ds-button--sm"
        onClick={() => {
          setManual(true);
          setMessage("");
        }}
      >
        <Pencil size={16} aria-hidden />
        {t("Kontodaten ändern")}
      </button>
      {message && <p role="status">{localized(message)}</p>}
      <Dialog
        open={open}
        title={t("Kontodaten ändern")}
        close={() => {
          if (!action.pending) closeEditor();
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
                await authApi.changeIdentity(profile.id, {
                  password: get("password"),
                  ...(mode === "username"
                    ? { username: value }
                    : mode === "email"
                      ? { email: value }
                      : { resend: mode === "resend" }),
                });
                form.reset();
                closeEditor();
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
              {t("Kontoänderung")}
              <select
                aria-label={t("Kontoänderung")}
                value={mode}
                disabled={action.pending}
                onChange={(e) => {
                  setMode(e.target.value);
                  setMessage("");
                }}
              >
                <option value="username">{t("Benutzername ändern")}</option>
                <option value="email">{t("E-Mail-Adresse ändern")}</option>
                {profile.pendingEmail && (
                  <>
                    <option value="resend">
                      {t("Bestätigung erneut senden")}
                    </option>
                    <option value="cancel">{t("Änderung abbrechen")}</option>
                  </>
                )}
              </select>
            </label>
            {(mode === "username" || mode === "email") && (
              <label key={mode}>
                {mode === "email"
                  ? t("Neue E-Mail-Adresse")
                  : t("Neuer Benutzername")}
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
              {t("Mit aktuellem Passwort bestätigen")}
              <input
                required
                maxLength={128}
                type="password"
                name="password"
                autoComplete="current-password"
              />
            </label>
            <div className="ds-actions">
              <Button
                type="button"
                variant="outline"
                disabled={action.pending}
                onClick={closeEditor}
              >
                {t("Abbrechen")}
              </Button>
              <button
                type="submit"
                className="ds-button ds-button--primary"
                disabled={action.pending}
              >
                {action.pending
                  ? t("Wird verarbeitet …")
                  : t("Kontoänderung bestätigen")}
              </button>
            </div>
            {action.error && (
              <p role="alert">{localizedMessage(action.error)}</p>
            )}
          </form>
        )}
      </Dialog>
    </section>
  );
}
