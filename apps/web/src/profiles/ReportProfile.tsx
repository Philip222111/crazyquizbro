import { useState } from "react";
import { api } from "../api-client";
import { useAuth } from "../auth/AuthProvider";
import { Dialog } from "../components/ui";
export function ReportProfile({ id }: { id: string }) {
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
        Profil melden
      </button>
      {!open && message && <p role="status">{message}</p>}
      <Dialog
        open={open}
        close={() => {
          if (!busy) setOpen(false);
        }}
        title="Profil melden"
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
              Meldegrund
              <select name="reason">
                <option value="NAME">Benutzer- oder Anzeigename</option>
                <option value="BIO">Profilbeschreibung</option>
                <option value="AVATAR">Avatar</option>
                <option value="IMPERSONATION">Identitätsmissbrauch</option>
                <option value="OTHER">Sonstiges</option>
              </select>
            </label>
            <label>
              Beschreibung
              <textarea name="detail" required maxLength={400} />
            </label>
            {message && <p role="alert">{message}</p>}
            <button disabled={busy}>Meldung senden</button>
          </form>
        )}
      </Dialog>
    </>
  );
}
