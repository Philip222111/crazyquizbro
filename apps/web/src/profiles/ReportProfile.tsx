import { useI18n } from "../i18n/LanguageProvider";
import { useState } from "react";
import { api, ApiClientError, object } from "../api-client";
import { useAuth } from "../auth/AuthProvider";
import { Button, Dialog } from "../components/ui";
import { useRead } from "../app/useRead";
import "./profiles.css";

function options(value: unknown) {
  const {
    available,
    pending,
    canAppeal,
    nameVersion,
    namePending,
    username,
    displayName,
  } = object(object(value).data);
  if (
    typeof available !== "boolean" ||
    typeof pending !== "boolean" ||
    typeof canAppeal !== "boolean"
  )
    throw new ApiClientError("invalid");
  const name =
    available &&
    typeof nameVersion === "number" &&
    Number.isSafeInteger(nameVersion) &&
    typeof username === "string" &&
    typeof displayName === "string" &&
    typeof namePending === "boolean"
      ? { nameVersion, username, displayName, namePending }
      : undefined;
  return { available, pending, canAppeal, name };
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
  const [selection, setSelection] = useState("");
  const [stale, setStale] = useState(false);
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
    open && !stale ? owner + id : "",
  );
  const name = current.value?.name;
  const canReportName = Boolean(name && !name.namePending);
  const pending = current.value?.pending;
  const selected =
    selection ||
    (canReportName && (!social || pending)
      ? "NAME"
      : social
        ? current.value?.available
          ? "SOCIAL_HARASSMENT"
          : "SOCIAL_APPEAL"
        : "BIO");
  return (
    <>
      <Button
        variant="outline"
        onClick={() => {
          setMessage("");
          setSelection("");
          setStale(false);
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
          (stale || current.error ? (
            <p role="alert">
              {stale
                ? t(
                    "Der Name wurde geändert oder du hast ihn bereits gemeldet. Lade den aktuellen Stand neu.",
                  )
                : label(current.error ?? "")}{" "}
              <Button
                onClick={() => {
                  setSelection("");
                  setStale(false);
                  current.reload();
                }}
              >
                {t("Erneut laden")}
              </Button>
            </p>
          ) : !current.value ? (
            <p role="status">{t("Wird geladen …")}</p>
          ) : pending && !canReportName ? (
            <p role="status">{t("Deine Meldung wartet auf Prüfung.")}</p>
          ) : !current.value.available &&
            !(social && current.value.canAppeal) ? (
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
                const reason = values.get("reason");
                const detail =
                  reason === "NAME"
                    ? t("Unangemessener Spielername")
                    : String(values.get("detail") ?? "")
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
                    {
                      reason,
                      detail,
                      ...(reason === "NAME" && name
                        ? { nameVersion: name.nameVersion }
                        : {}),
                    },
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
                      if (
                        reason === "NAME" &&
                        error instanceof ApiClientError &&
                        error.code === "CONFLICT"
                      ) {
                        setStale(true);
                        return;
                      }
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
                <select
                  name="reason"
                  value={selected}
                  disabled={busy}
                  onChange={(e) => {
                    setMessage("");
                    setSelection(e.target.value);
                  }}
                >
                  {canReportName && (
                    <option value="NAME">
                      {t("Unangemessener Spielername")}
                    </option>
                  )}
                  {!pending &&
                    (social ? (
                      <>
                        {current.value?.available && (
                          <>
                            <option value="SOCIAL_HARASSMENT">
                              {t("Belästigung")}
                            </option>
                            <option value="SOCIAL_SPAM">
                              {t("Spam oder wiederholte Anfragen")}
                            </option>
                            <option value="SOCIAL_OTHER">
                              {t("Sonstiges")}
                            </option>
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
                        <option value="BIO">{t("Profilbeschreibung")}</option>
                        <option value="AVATAR">{t("Avatar")}</option>
                        <option value="IMPERSONATION">
                          {t("Identitätsmissbrauch")}
                        </option>
                        <option value="OTHER">{t("Sonstiges")}</option>
                      </>
                    ))}
                </select>
              </label>
              {name?.namePending && (
                <small>{t("Du hast diesen Namen bereits gemeldet.")}</small>
              )}
              {name && selected === "NAME" ? (
                <p className="profile-bio">
                  <bdi>{name.displayName}</bdi> <bdi>@{name.username}</bdi>
                </p>
              ) : (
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
              )}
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
