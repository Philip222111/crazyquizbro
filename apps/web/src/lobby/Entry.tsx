import { useRef, useState } from "react";
import { Globe2, LockKeyhole, LogIn } from "lucide-react";
import { Button } from "../components/ui";
import { useI18n } from "../i18n/LanguageProvider";
import "./entry.css";

type Mode = "pyramid" | "unranked";
export function LobbyArt({ mode }: { mode: Mode | "ranked" | "join" }) {
  return <div aria-hidden="true" className="lobby-art" data-motif={mode} />;
}

export function LobbyVisibility({
  isPublic,
  change,
}: {
  isPublic: boolean;
  change: (value: boolean) => void;
}) {
  const { t } = useI18n();
  return (
    <div className="ds-segments entry-visibility">
      <button
        type="button"
        aria-pressed={!isPublic}
        onClick={() => change(false)}
      >
        <LockKeyhole size={17} aria-hidden />
        {t("Privat")}
      </button>
      <button
        type="button"
        aria-pressed={isPublic}
        onClick={() => change(true)}
      >
        <Globe2 size={17} aria-hidden />
        {t("Öffentlich")}
      </button>
    </div>
  );
}

function invitationCode(input: string, mode: Mode) {
  const value = input.trim();
  const valid = (code: string) =>
    /^[a-f0-9]{10}$/i.test(code) ? code.toUpperCase() : "";
  const plain = valid(value.replace(/[\s-]/g, ""));
  if (plain) return plain;
  try {
    const url = new URL(value);
    if (
      url.origin !== location.origin ||
      url.pathname !== "/play" ||
      url.searchParams.get("modus") !== mode ||
      url.searchParams.getAll("modus").length !== 1 ||
      url.searchParams.getAll("code").length !== 1
    )
      return "";
    return valid(url.searchParams.get("code") ?? "");
  } catch {
    return "";
  }
}

export function JoinShortcut() {
  const { t } = useI18n();
  return (
    <a
      className="jump-code ds-button ds-button--outline"
      href="#lobby-code"
      onClick={(event) => {
        event.preventDefault();
        const field = document.getElementById("lobby-code");
        field?.focus({ preventScroll: true });
        field?.scrollIntoView({ block: "center" });
      }}
    >
      <LogIn size={18} aria-hidden />
      {t("Mit Code beitreten")}
    </a>
  );
}

export function useInvitation(initial: string | null, mode: Mode) {
  const [invite, setInvite] = useState(
    () => invitationCode(initial ?? "", mode) || initial?.trim() || "",
  );
  return { invite, setInvite, joining: !!invite.trim() };
}

export function JoinCard({
  mode,
  invitation,
  busy,
  join,
}: {
  mode: Mode;
  invitation: ReturnType<typeof useInvitation>;
  busy: boolean;
  join: (code: string) => void;
}) {
  const { t } = useI18n();
  const field = useRef<HTMLInputElement>(null);
  const { invite, setInvite, joining } = invitation;
  const [invalid, setInvalid] = useState(false);
  return (
    <form
      className="entry-tile join-lobby"
      onSubmit={(event) => {
        event.preventDefault();
        const code = invitationCode(invite, mode);
        if (!code) {
          setInvalid(true);
          field.current?.focus();
          return;
        }
        join(code);
      }}
    >
      <LobbyArt mode="join" />
      <div className="entry-intro">
        <h2>
          <button
            type="button"
            className="focus-code"
            onClick={() => {
              field.current?.focus();
              field.current?.select();
            }}
            disabled={busy}
          >
            {t("Mit Code beitreten")}
          </button>
        </h2>
        <p>{t("Hast du eine Einladung erhalten?")}</p>
      </div>
      <label>
        {t("Lobby-Code oder Einladungslink")}
        <input
          ref={field}
          required
          value={invite}
          id="lobby-code"
          placeholder={t("Lobby-Code")}
          disabled={busy}
          onChange={(event) => {
            const value = event.currentTarget.value;
            setInvalid(false);
            setInvite(invitationCode(value, mode) || value);
          }}
          autoComplete="off"
          spellCheck={false}
          dir="ltr"
          aria-invalid={invalid}
          aria-describedby={invalid ? "invite-error" : undefined}
        />
      </label>
      {invalid && (
        <p role="alert" id="invite-error">
          {mode === "pyramid"
            ? t(
                "Gib den zehnstelligen Code (0–9, A–F) oder den Link dieser Pyramiden-Lobby ein.",
              )
            : t(
                "Gib den zehnstelligen Code (0–9, A–F) oder den Link dieser Unranked-Lobby ein.",
              )}
        </p>
      )}
      <Button
        variant={joining ? "primary" : "outline"}
        type="submit"
        disabled={busy || !joining}
      >
        <LogIn size={19} aria-hidden />
        {t("Lobby beitreten")}
      </Button>
    </form>
  );
}
