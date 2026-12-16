import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { asLocale, defaultLocale, type Locale } from "@mindclash/shared";
import { useAuth } from "../auth/AuthProvider";
import { usePlayer } from "../profiles/PlayerProvider";
import {
  hasCatalog,
  loadCatalog,
  onCatalogLoaded,
  translate,
  translateLabel,
  type Message,
} from "./messages";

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
export const initialLanguageReady = loadCatalog(initialGuest).catch(() => {});
const Context = createContext<LanguageContext>({
  locale: initialGuest,
  t: (id, values) => translate(initialGuest, id, values),
  label: (source) => translateLabel(initialGuest, source),
  changeLanguage: async () => {},
  busy: false,
  error: false,
});

function useGuestLanguage() {
  const [guest, setGuest] = useState(guestPreference);
  const [failed, setFailed] = useState(false);
  const choice = useRef(0);
  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key === guestLocaleKey || event.key === null)
        setGuest(guestPreference());
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  const changeGuest = async (next: Locale) => {
    const version = ++choice.current;
    try {
      await loadCatalog(next);
    } catch {
      if (version === choice.current) setFailed(true);
      return;
    }
    if (version !== choice.current) return;
    setFailed(false);
    setGuest(next);
    try {
      localStorage.setItem(guestLocaleKey, next);
    } catch {
      /* retain the session preference */
    }
  };
  return [guest, changeGuest, failed] as const;
}

function useTranslations(requested: Locale) {
  const available = useSyncExternalStore(onCatalogLoaded, () =>
    hasCatalog(requested),
  );
  const [failure, setFailure] = useState<Locale>();
  useEffect(() => {
    if (available) return;
    let active = true;
    void loadCatalog(requested).catch(() => {
      if (active) setFailure(requested);
    });
    return () => {
      active = false;
    };
  }, [requested, available]);
  const locale = available ? requested : defaultLocale;
  useLayoutEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);
  const t = useCallback<LanguageContext["t"]>(
    (id, values) => translate(locale, id, values),
    [locale],
  );
  const label = useCallback(
    (source: string) => translateLabel(locale, source),
    [locale],
  );
  return {
    locale,
    t,
    label,
    error: failure === requested && !hasCatalog(requested),
  };
}

export function GuestLanguageProvider({ children }: { children: ReactNode }) {
  const [locale, changeGuest, failed] = useGuestLanguage();
  const translations = useTranslations(locale);
  return (
    <Context.Provider
      value={{
        ...translations,
        busy: false,
        error: failed || translations.error,
        changeLanguage: changeGuest,
      }}
    >
      {children}
    </Context.Provider>
  );
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const { state } = useAuth();
  const { profile, save, busy } = usePlayer();
  const [guest, changeGuest, guestFailed] = useGuestLanguage();
  const [pending, setPending] = useState<{ owner: string; locale: Locale }>();
  const [failedOwner, setFailedOwner] = useState<string>();
  const writing = useRef(false);
  const owner = state.status === "authenticated" ? state.user.id : undefined;
  const locale = owner
    ? pending?.owner === owner
      ? pending.locale
      : profile ? asLocale(profile.settings.language) : guest
    : guest;

  async function changeLanguage(next: Locale) {
    if (writing.current) return;
    if (state.status === "guest" || state.status === "error") {
      await changeGuest(next);
    } else if (owner && profile && !busy) {
      if (next === locale && hasCatalog(next)) return;
      writing.current = true;
      setFailedOwner(undefined);
      setPending({ owner, locale });
      try {
        await loadCatalog(next);
        setPending({ owner, locale: next });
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
  const translations = useTranslations(locale);
  return (
    <Context.Provider
      value={{
        ...translations,
        changeLanguage,
        error:
          translations.error || (owner ? failedOwner === owner : guestFailed),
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
