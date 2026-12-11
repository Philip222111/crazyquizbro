import {
  type LucideIcon,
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
import type { Availability } from "./availability";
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
export interface GameMode {
  slug: string;
  title: string;
  description: string;
  format: string;
  icon: LucideIcon;
  availability: Availability;
  duration?: string;
}

export const modes: readonly GameMode[] = [
  {
    slug: "duel",
    title: "Ranked Duel",
    description: "Ein gewertetes Duell zwischen zwei Spielern.",
    format: "2 Spieler",
    icon: Swords,
    availability: "PLANNED",
  },
  {
    slug: "casual",
    title: "Casual",
    description: "Ungewertete Wissensduelle ohne Rangdruck.",
    format: "Mehrspieler",
    icon: Gamepad2,
    availability: "PLANNED",
  },
  {
    slug: "conquest",
    title: "Knowledge Conquest",
    description: "Mit Wissen Gebiete erobern.",
    format: "Mehrspieler",
    icon: Map,
    availability: "PLANNED",
  },
  {
    slug: "royale",
    title: "Knowledge Royale",
    description: "In Ausscheidungsrunden bestehen.",
    format: "Mehrspieler",
    icon: Crown,
    availability: "PLANNED",
  },
  {
    slug: "team",
    title: "Team Clash",
    description: "Gemeinsam als Team Fragen lösen.",
    format: "Teams",
    icon: Shield,
    availability: "PLANNED",
  },
  {
    slug: "speedrun",
    title: "Speedrun",
    description: "Unter Zeitdruck richtige Antworten sammeln.",
    format: "Anzahl offen",
    icon: Timer,
    availability: "PLANNED",
  },
  {
    slug: "boss-raid",
    title: "Boss Raid",
    description: "Kooperative Herausforderungen meistern.",
    format: "Kooperativ",
    icon: Zap,
    availability: "PLANNED",
  },
  {
    slug: "private",
    title: "Private Lobby",
    description: "Gemeinsame Spiele mit eingeladenen Freunden.",
    format: "Private Gruppe",
    icon: Key,
    availability: "PLANNED",
  },
  {
    slug: "bots",
    title: "Training gegen Bots",
    description: "Gegen computergesteuerte Gegner üben.",
    format: "1 Spieler + Bots",
    icon: Bot,
    availability: "AVAILABLE",
  },
];
export const sections = ["Allgemein", "Gameplay", "Audio", "Konto", "Datenschutz"];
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
