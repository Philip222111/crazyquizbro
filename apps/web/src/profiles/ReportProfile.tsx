import { useI18n } from "../i18n/LanguageProvider";
import { useState } from "react";
import { api, ApiClientError, object } from "../api-client";
import { useAuth } from "../auth/AuthProvider";
import { Button, Dialog } from "../components/ui";
import { useRead } from "../app/useRead";
import "./profiles.css";

function options(value: unknown) {
  const { available, pending, canAppeal } = object(object(value).data);
  if (
    typeof available !== "boolean" ||
    typeof pending !== "boolean" ||
    typeof canAppeal !== "boolean"
  )
    throw new ApiClientError("invalid");
  return { available, pending, canAppeal };
}

export function ReportProfile({
  id,
  social = false,
}: {
  id: string;
  social?: boolean;
}) {
  const { state } = useAuth();
  if (
    state.status !== "authenticated" ||
    state.user.id === id ||
    state.user.guest
  )
    return null;
  return (
    <Report
      key={state.user.id + id}
      owner={state.user.id}
      id={id}
      social={social}
    />
  );
}

function Report({
  owner,
  id,
  social,
}: {
  owner: string;
  id: string;
  social: boolean;
}) {
  const { t, label } = useI18n();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const path = "/api/v1/profiles/" + id + "/reports";
  const title = t(social ? "Spieler melden" : "Profil melden");
  const current = useRead(
    (signal) =>
      api.get(path + "/options", options, {
        authenticated: true,
        expectedAccount: owner,
        signal,
      }),
    open && social ? owner + id : "",
  );
  return (
    <>
      <Button
        variant="outline"
        onClick={() => {
          setMessage("");
          setOpen(true);
        }}
      >
        {title}
      </Button>
      {!open && message && <p role="status">{label(message)}</p>}
      <Dialog
        open={open}
        close={() => {
          if (!busy) setOpen(false);
        }}
        title={title}
      >
        {open &&
          (current.error ? (
            <p role="alert">
              {label(current.error)}{" "}
              <Button onClick={current.reload}>{t("Erneut laden")}</Button>
            </p>
          ) : social && !current.value ? (
            <p role="status">{t("Wird geladen …")}</p>
          ) : current.value?.pending ? (
            <p role="status">{t("Deine Meldung wartet auf Prüfung.")}</p>
          ) : social &&
            !current.value?.available &&
            !current.value?.canAppeal ? (
            <p>
              {t(
                "Private Konten kannst du bei einer eingegangenen Anfrage, einer Freundschaft oder nach dem Blockieren melden.",
              )}
            </p>
          ) : (
            <form
              className="profile-form"
              onSubmit={(event) => {
                event.preventDefault();
                if (busy) return;
                const values = new FormData(event.currentTarget);
                const detail = String(values.get("detail") ?? "")
                  .trim()
                  .replace(/\s+/gu, " ");
                if (!detail) {
                  setMessage("Die Meldung konnte nicht gespeichert werden.");
                  return;
                }
                setBusy(true);
                setMessage("");
                void api
                  .post(
                    path,
                    { reason: values.get("reason"), detail },
                    (value) => {
                      if (object(object(value).data).received !== true)
                        throw new ApiClientError("invalid");
                      return true;
                    },
                    {
                      authenticated: true,
                      expectedAccount: owner,
                      retry: false,
                    },
                  )
                  .then(
                    () => {
                      setOpen(false);
                      setMessage("Die Meldung wurde aufgenommen.");
                    },
                    (error) => {
                      setMessage(
                        error instanceof Error
                          ? error.message
                          : "Die Meldung konnte nicht gespeichert werden.",
                      );
                    },
                  )
                  .finally(() => setBusy(false));
              }}
            >
              {social && (
                <p>
                  {t(
                    "Die Moderation prüft Meldungen. Einsprüche gehen an die Administration. Blockieren bleibt separat möglich.",
                  )}
                </p>
              )}
              <label>
                {t("Meldegrund")}
                <select name="reason" disabled={busy}>
                  {social ? (
                    <>
                      {current.value?.available && (
                        <>
                          <option value="SOCIAL_HARASSMENT">
                            {t("Belästigung")}
                          </option>
                          <option value="SOCIAL_SPAM">
                            {t("Spam oder wiederholte Anfragen")}
                          </option>
                          <option value="SOCIAL_OTHER">{t("Sonstiges")}</option>
                        </>
                      )}
                      {current.value?.canAppeal && (
                        <option value="SOCIAL_APPEAL">
                          {t("Einspruch zur letzten Meldung")}
                        </option>
                      )}
                    </>
                  ) : (
                    <>
                      <option value="NAME">
                        {t("Benutzer- oder Anzeigename")}
                      </option>
                      <option value="BIO">{t("Profilbeschreibung")}</option>
                      <option value="AVATAR">{t("Avatar")}</option>
                      <option value="IMPERSONATION">
                        {t("Identitätsmissbrauch")}
                      </option>
                      <option value="OTHER">{t("Sonstiges")}</option>
                    </>
                  )}
                </select>
              </label>
              <label>
                {t("Beschreibung")}
                <small>
                  {t(
                    "Beschreibe den Vorfall ohne persönliche Daten. Maximal 400 Zeichen.",
                  )}
                </small>
                <textarea
                  name="detail"
                  required
                  maxLength={400}
                  disabled={busy}
                />
              </label>
              {message && <p role="alert">{label(message)}</p>}
              <Button type="submit" loading={busy}>
                {t("Meldung senden")}
              </Button>
            </form>
          ))}
      </Dialog>
    </>
  );
}
