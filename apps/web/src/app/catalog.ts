import {
  House,
  Swords,
  Globe,
  Target,
  Trophy,
  ChartColumn,
  Award,
  Users,
  Flag,
  Mail,
  Calendar,
  FlaskConical,
  ShoppingBag,
  User,
  Backpack,
  Settings,
  Map,
  Crown,
  Timer,
  Shield,
  Zap,
  Key,
  Bot,
  Gamepad2,
} from "lucide-react";
export const groups = [
  [
    "Spielen",
    [
      ["/", "Dashboard", House],
      ["/play", "Spielen", Swords],
      ["/universe", "Wissensuniversum", Globe],
      ["/training", "Trainingszentrum", Target],
    ],
  ],
  [
    "Wettbewerb & Fortschritt",
    [
      ["/leaderboards", "Ranglisten", Trophy],
      ["/statistics", "Statistiken", ChartColumn],
      ["/achievements", "Erfolge", Award],
    ],
  ],
  [
    "Community",
    [
      ["/friends", "Freunde", Users],
      ["/clans", "Clans", Flag],
      ["/messages", "Nachrichten", Mail],
      ["/events", "Events", Calendar],
    ],
  ],
  [
    "Entdecken",
    [
      ["/laboratory", "Quiz Laboratory", FlaskConical],
      ["/shop", "Kosmetischer Shop", ShoppingBag],
    ],
  ],
  [
    "Persönlich",
    [
      ["/profile", "Profil", User],
      ["/inventory", "Inventar", Backpack],
      ["/settings", "Einstellungen", Settings],
    ],
  ],
] as const;
export const modes = [
  [
    "duel",
    "Ranked Duel",
    "Ein gewertetes Duell zwischen zwei Spielern.",
    "2 Spieler",
    Swords,
  ],
  [
    "casual",
    "Casual",
    "Ungewertete Wissensduelle ohne Rangdruck.",
    "Mehrspieler",
    Gamepad2,
  ],
  [
    "conquest",
    "Knowledge Conquest",
    "Mit Wissen Gebiete erobern.",
    "Mehrspieler",
    Map,
  ],
  [
    "royale",
    "Knowledge Royale",
    "In Ausscheidungsrunden bestehen.",
    "Mehrspieler",
    Crown,
  ],
  ["team", "Team Clash", "Gemeinsam als Team Fragen lösen.", "Teams", Shield],
  [
    "speedrun",
    "Speedrun",
    "Unter Zeitdruck richtige Antworten sammeln.",
    "Anzahl offen",
    Timer,
  ],
  [
    "boss-raid",
    "Boss Raid",
    "Kooperative Herausforderungen meistern.",
    "Kooperativ",
    Zap,
  ],
  [
    "private",
    "Private Lobby",
    "Gemeinsame Spiele mit eingeladenen Freunden.",
    "Private Gruppe",
    Key,
  ],
  [
    "bots",
    "Training gegen Bots",
    "Gegen computergesteuerte Gegner üben.",
    "1 Spieler + Bots",
    Bot,
  ],
] as const;
export const sections = [
  "Allgemein",
  "Sprache",
  "Darstellung",
  "Audio",
  "Gameplay",
  "Benachrichtigungen",
  "Datenschutz",
  "Konto",
  "Barrierefreiheit",
];
export const entries = [
  ...groups.flatMap(([, items]) =>
    items.map(([path, title]) => ({
      path: String(path),
      title: String(title),
    })),
  ),
  ...modes.map(([slug, title]) => ({ path: "/play/" + slug, title })),
  ...Object.entries({
    "/profile/:username": "Öffentliches Profil",
    "/login": "Anmelden",
    "/register": "Registrieren",
    "/forgot-password": "Passwort vergessen",
    "/reset-password": "Passwort zurücksetzen",
    "/system": "Systemstatus",
    "/maintenance": "Wartung",
    "/offline": "Offline",
    "/error": "Anwendungsfehler",
  }).map(([path, title]) => ({ path, title })),
];
