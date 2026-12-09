import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { asLocale, defaultLocale, type Locale } from "@mindclash/shared";
import { useAuth } from "../auth/AuthProvider";
import { usePlayer } from "../profiles/PlayerProvider";
import { translate, translateLabel, type Message } from "./messages";

export const guestLocaleKey = "mindclash.locale";
function guestPreference(): Locale {
  try {
    return asLocale(localStorage.getItem(guestLocaleKey));
  } catch {
    return defaultLocale;
  }
}
interface LanguageContext {
  locale: Locale;
  t: (message: Message, values?: Record<string, string | number>) => string;
  label: (source: string) => string;
  changeLanguage: (locale: Locale) => Promise<void>;
  busy: boolean;
  error: boolean;
}
const initialGuest = guestPreference();
const Context = createContext<LanguageContext>({
  locale: initialGuest,
  t: (id, values) => translate(initialGuest, id, values),
  label: (source) => translateLabel(initialGuest, source),
  changeLanguage: async () => {},
  busy: false,
  error: false,
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const { state } = useAuth();
  const { profile, save, busy } = usePlayer();
  const [guest, setGuest] = useState(guestPreference);
  const [pending, setPending] = useState<{ owner: string; locale: Locale }>();
  const [failedOwner, setFailedOwner] = useState<string>();
  const writing = useRef(false);
  const owner = state.status === "authenticated" ? state.user.id : undefined;
  const locale = owner
    ? pending?.owner === owner
      ? pending.locale
      : asLocale(profile?.settings.language)
    : guest;

  useLayoutEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);
  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key === guestLocaleKey || event.key === null)
        setGuest(guestPreference());
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  async function changeLanguage(next: Locale) {
    if (next === locale || writing.current) return;
    if (state.status === "guest" || state.status === "error") {
      setGuest(next);
      try {
        localStorage.setItem(guestLocaleKey, next);
      } catch {
        /* retain the session preference */
      }
    } else if (owner && profile && !busy) {
      writing.current = true;
      setFailedOwner(undefined);
      setPending({ owner, locale: next });
      try {
        await save({
          revision: profile.revision,
          settings: { ...profile.settings, language: next },
        });
      } catch {
        setFailedOwner(owner);
      } finally {
        writing.current = false;
        setPending(undefined);
      }
    }
  }
  const t = useCallback<LanguageContext["t"]>(
    (id, values) => translate(locale, id, values),
    [locale],
  );
  const label = useCallback(
    (source: string) => translateLabel(locale, source),
    [locale],
  );
  return (
    <Context.Provider
      value={{
        locale,
        t,
        label,
        changeLanguage,
        error: !!owner && failedOwner === owner,
        busy:
          state.status === "initializing" ||
          (!!owner && (!profile || busy || !!pending)),
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function CatalogLabel({ source }: { source: string }) {
  return useI18n().label(source);
}

export function MessageText({ id }: { id: Message }) {
  return useI18n().t(id);
}

export function useI18n() {
  return useContext(Context);
}
