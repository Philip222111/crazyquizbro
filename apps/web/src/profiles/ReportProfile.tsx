import { useI18n } from "../i18n/LanguageProvider";
import { useState } from "react";
import { api } from "../api-client";
import { useAuth } from "../auth/AuthProvider";
import { Dialog } from "../components/ui";
export function ReportProfile({ id }: { id: string }) {
  const { t, label: localized } = useI18n();
  const { state } = useAuth();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  if (state.status !== "authenticated" || state.user.id === id) return null;
  const owner = state.user.id;
  return (
    <>
      <button
        type="button"
        className="ds-button ds-button--outline"
        onClick={() => {
          setMessage("");
          setOpen(true);
        }}
      >
        {t("Profil melden")}
      </button>
      {!open && message && <p role="status">{localized(message)}</p>}
      <Dialog
        open={open}
        close={() => {
          if (!busy) setOpen(false);
        }}
        title={t("Profil melden")}
      >
        {open && (
          <form
            className="profile-form"
            onSubmit={(event) => {
              event.preventDefault();
              if (busy) return;
              const values = new FormData(event.currentTarget);
              setBusy(true);
              setMessage("");
              void api
                .post(
                  "/api/v1/profiles/" + id + "/reports",
                  {
                    reason: values.get("reason"),
                    detail: values.get("detail"),
                  },
                  () => true,
                  { authenticated: true, expectedAccount: owner, retry: false },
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
            <label>
              {t("Meldegrund")}
              <select name="reason">
                <option value="NAME">{t("Benutzer- oder Anzeigename")}</option>
                <option value="BIO">{t("Profilbeschreibung")}</option>
                <option value="AVATAR">{t("Avatar")}</option>
                <option value="IMPERSONATION">
                  {t("Identitätsmissbrauch")}
                </option>
                <option value="OTHER">{t("Sonstiges")}</option>
              </select>
            </label>
            <label>
              {t("Beschreibung")}
              <textarea name="detail" required maxLength={400} />
            </label>
            {message && <p role="alert">{localized(message)}</p>}
            <button disabled={busy}>{t("Meldung senden")}</button>
          </form>
        )}
      </Dialog>
    </>
  );
}
