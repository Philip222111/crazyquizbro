import type { Locale } from "./locales.js";

export const PROFILE_PATH = "/api/v1/profiles";
export const playerLimits = {
  bio: 300,
  displayName: 40,
  favorites: 500,
  loadout: 5,
  interests: 6,
} as const;

// IDs are persisted and stay stable when the label or artwork changes.
export const profileCatalog = [
  ["geografie", "Kartograf", "Konturlinien", "entdecken"],
  ["geschichte", "Chronistin", "Antikes Archiv", "kultur"],
  ["wissenschaft", "Laborpionier", "Molekülspuren", "forschung"],
  ["mathematik", "Geometerin", "Fraktales Gitter", "forschung"],
  ["sport", "Sprinterin", "Zielgerade", "wettbewerb"],
  ["film-serien", "Regisseur", "Lichtkegel", "kultur"],
  ["musik", "Komponistin", "Frequenzfeld", "kultur"],
  ["technologie", "Ingenieur", "Schaltkreis", "forschung"],
  ["weltraum", "Astronautin", "Orionnebel", "entdecken"],
  ["natur-tiere", "Naturforscher", "Blattadern", "entdecken"],
  ["literatur", "Erzählerin", "Bibliothek", "kultur"],
  ["sprachen", "Dolmetscher", "Dialogspuren", "kultur"],
  ["gaming", "Arcade-Pilotin", "Pixelarena", "wettbewerb"],
  ["wirtschaft", "Analyst", "Marktlinien", "forschung"],
  ["politik", "Diplomatin", "Forum", "kultur"],
  ["psychologie", "Beobachter", "Gedankennetz", "forschung"],
  ["essen-trinken", "Aromaforscherin", "Gewürzpfad", "entdecken"],
  ["kunst-kultur", "Mosaikkünstler", "Pigmentfeld", "kultur"],
  ["medizin", "Sanitäterin", "Pulskammer", "forschung"],
  ["logik-raetsel", "Rätselmeister", "Labyrinth", "wettbewerb"],
  ["aktualitaet", "Reporterin", "Nachrichtenpuls", "entdecken"],
  ["handwerk", "Feinmechaniker", "Werkbank", "forschung"],
  ["kuriositaeten", "Kuratorin", "Wunderkammer", "entdecken"],
  ["mystery", "Nebelwächter", "Dunkles Prisma", "wettbewerb"],
] as const;

export const profileAccents = {
  violett: ["Violett", "#bba5ff"],
  tuerkis: ["Türkis", "#8ff3df"],
  blau: ["Blau", "#94cbff"],
  gruen: ["Grün", "#a7e5a3"],
  gold: ["Gold", "#ffe299"],
  orange: ["Orange", "#ffc098"],
  rot: ["Rot", "#ffa9ad"],
  pink: ["Pink", "#f3b0ec"],
  silber: ["Silber", "#ccd8ee"],
} as const;
export type ProfileAccent = keyof typeof profileAccents;
export const profileDefaults = {
  avatar: "weltraum",
  banner: "weltraum",
  accent: "violett",
} as const;
export const profileFields = [
  "publicProfile",
  "bio",
  "interests",
  "signature",
  "joinedAt",
] as const;
export type ProfilePrivacy = Record<(typeof profileFields)[number], boolean>;
export type ProfileTopic = { id: string; slug: string; name: string };
export type PlayerIdentity = {
  id: string;
  username: string;
  displayName: string;
  avatar: string;
  banner: string;
  accent: ProfileAccent;
};
export type PublicPlayer = PlayerIdentity & {
  bio?: string;
  joinedAt?: string;
  interests?: ProfileTopic[];
  signature?: ProfileTopic[];
};
export type ProfileEdit = {
  displayName: string;
  bio: string;
  avatar: string | null;
  banner: string | null;
  accent: ProfileAccent;
};
export type ProfileSettings = {
  language: Locale;
  showInterestsOnDashboard: boolean;
};
export type ProfileKnowledge = {
  favorites: string[];
  loadout: string[];
  interests: string[];
};
import type { SavedTrainingPreset } from "./training.js";

export type OwnProfile = PlayerIdentity & {
  trainingPresets: SavedTrainingPreset[];
  revision: number;
  pendingEmail?: string | null;
  email: string;
  emailVerified: boolean;
  joinedAt: string;
  updatedAt: string;
  edit: ProfileEdit;
  settings: ProfileSettings;
  privacy: ProfilePrivacy;
  visibilityChosen: boolean;
  knowledge: ProfileKnowledge;
  interestTopics: ProfileTopic[];
  complete: number;
};
export type ProfileUpdate = {
  trainingPresets?: SavedTrainingPreset[];
  revision: number;
  edit?: ProfileEdit;
  settings?: ProfileSettings;
  privacy?: ProfilePrivacy;
  knowledge?: Partial<ProfileKnowledge>;
};
