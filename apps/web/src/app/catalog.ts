import { House, Swords, Globe, Trophy, Users } from "lucide-react";
export const sections = [
  "Allgemein",
  "Gameplay",
  "Audio",
  "Konto",
  "Datenschutz",
] as const;
export const coreNavigation = {
  home: ["/", "Start", House],
  worlds: ["/universe", "Wissenswelten", Globe],
  play: ["/play", "Spielen", Swords],
  ranking: ["/leaderboards", "Rangliste", Trophy],
  friends: ["/friends", "Freunde", Users],
} as const;
export const entries = [
  ...Object.values(coreNavigation).map(([path, title]) => ({ path, title })),
  ...Object.entries({
    "/profile": "Profil",
    "/settings": "Einstellungen",
    "/profile/:username": "Öffentliches Profil",
    "/login": "Anmelden",
    "/register": "Registrieren",
    "/forgot-password": "Passwort vergessen",
    "/reset-password": "Passwort zurücksetzen",
    "/verify-email": "E-Mail-Adresse bestätigen",
    "/system": "Systemstatus",
    "/maintenance": "Wartung",
    "/offline": "Offline",
    "/error": "Anwendungsfehler",
  }).map(([path, title]) => ({ path, title })),
];
