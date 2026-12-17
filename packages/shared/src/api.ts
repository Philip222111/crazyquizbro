export const API_VERSION = "1";
export const API_V1 = "/api/v" + API_VERSION;
export const CATEGORY_PATH = API_V1 + "/categories";
export const API_ERROR_MESSAGES = {
  BAD_REQUEST: "Die Anfrage ist ungültig.",
  VALIDATION_FAILED: "Die Eingabedaten sind ungültig.",
  UNAUTHENTICATED: "Eine Anmeldung ist erforderlich.",
  INVALID_CREDENTIALS:
    "Die Zugangsdaten sind ungültig oder das Konto ist nicht verfügbar.",
  EMAIL_VERIFICATION_REQUIRED: "Bestätige zuerst deine E-Mail-Adresse.",
  NAME_FORBIDDEN: "Dieser Name ist nicht erlaubt. Bitte wähle einen anderen Namen.",
  USERNAME_TAKEN: "Dieser Benutzername ist bereits vergeben.",
  INVALID_AUTH_TOKEN:
    "Der Link ist ungültig, abgelaufen oder bereits verwendet.",
  FORBIDDEN: "Keine Berechtigung für diese Aktion.",
  RESOURCE_NOT_FOUND: "Die angeforderte Ressource wurde nicht gefunden.",
  CONFLICT: "Die Anfrage steht im Konflikt mit bestehenden Daten.",
  PROFILE_CHANGED:
    "Deine Kontodaten wurden inzwischen geändert. Lade den aktuellen Stand und prüfe deine Änderungen erneut.",
  DUPLICATE_RESOURCE: "Der Datensatz existiert bereits.",
  PAYLOAD_TOO_LARGE: "Die Anfrage ist zu gross.",
  UNSUPPORTED_MEDIA: "Das Inhaltsformat wird nicht unterstützt.",
  GAME_NOT_FOUND: "Der Match ist nicht verfügbar.",
  GAME_STATE_CONFLICT: "Diese Aktion ist im aktuellen Matchzustand nicht möglich.",
  RANKED_PUBLIC_REQUIRED: "Für Ranked brauchst du ein öffentliches Profil.",
  GAME_POOL_INSUFFICIENT: "Für diese Konfiguration sind zu wenige freigegebene Fragen verfügbar.",
  GAME_CATEGORY_INVALID: "Mindestens eine ausgewählte Wissenswelt oder Unterkategorie ist ungültig.",
  GAME_LIMIT_REACHED: "Das Limit für aktive Matches wurde erreicht.",
  GAME_REQUEST_CONFLICT: "Die Anfragekennung wurde bereits für einen anderen Befehl verwendet.",
  GAME_ANSWER_INVALID: "Die Option gehört nicht zur aktuellen Frage.",
  GAME_ANSWER_SUBMITTED: "Die Antwort für diese Runde ist bereits gespeichert.",
  GAME_WINDOW_CLOSED: "Das Antwortfenster ist geschlossen.",
  RATE_LIMITED: "Zu viele Anfragen. Bitte warte einen Moment.",
  SERVICE_UNAVAILABLE: "Der Dienst ist vorübergehend nicht verfügbar.",
  REQUEST_TIMEOUT: "Die Anfrage hat zu lange gedauert.",
  INTERNAL_ERROR: "Ein interner Fehler ist aufgetreten.",
} as const;

export type ApiErrorCode = keyof typeof API_ERROR_MESSAGES;
export interface ApiMeta {
  requestId: string;
  timestamp: string;
}
export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
export interface ApiSuccess<T, M extends ApiMeta = ApiMeta> {
  success: true;
  data: T;
  meta: M;
}
export interface ApiFailure {
  success: false;
  error: { code: ApiErrorCode; message: string };
  meta: ApiMeta;
}
export type ApiPage<T> = ApiSuccess<T[], ApiMeta & Pagination>;
export interface PublicCategory {
  id: string;
  slug: string;
  name: string;
  description: string;
  iconRef: string;
  themeColor: string;
  parentId: string | null;
  sortOrder: number;
}
export interface CategoryNode extends PublicCategory {
  trainingCounts?: Partial<Record<import("./locales.js").Locale, number>>;
  children: CategoryNode[];
}
export interface CategoryQuery {
  page?: number;
  limit?: number;
  level?: "root" | "child";
  parentId?: string;
  search?: string;
  slug?: string;
  sort?: "order" | "name" | "slug";
  direction?: "asc" | "desc";
}
export const PAGINATION_DEFAULTS = {
  page: 1,
  limit: 20,
  maxLimit: 100,
  maxPage: 10_000,
} as const;
export const CATEGORY_TREE_MAX_DEPTH = 8;
export const CATEGORY_TREE_MAX_NODES = 2000;
