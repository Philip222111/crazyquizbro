import { useEffect, useId, useState } from "react";
import {
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  Boxes,
  CircleHelp,
  Component,
  Gamepad2,
  Globe2,
  Layers3,
  Palette,
  RadioTower,
  Shield,
  Sparkles,
  Swords,
  Zap,
} from "lucide-react";
import {
  Accordion,
  Alert,
  AvatarGroup,
  Button,
  Card,
  CategoryBadge,
  Checkbox,
  CircularProgress,
  ComingSoonState,
  ConfirmationDialog,
  ContextMenu,
  Dialog,
  Divider,
  Drawer,
  Dropdown,
  EmptyState,
  ErrorState,
  GamingCard,
  IconButton,
  LoadingState,
  MaintenanceState,
  Modal,
  OfflineState,
  PasswordInput,
  ProgressBar,
  Radio,
  SearchInput,
  Select,
  Skeleton,
  Slider,
  Spinner,
  StatCard,
  StatusBadge,
  Switch,
  Tabs,
  Textarea,
  TextInput,
  Toast,
  Tooltip,
} from "../components/ui";
import {
  AchievementCard,
  AnswerOption,
  CategoryCard,
  ConnectionIndicator,
  DefeatBanner,
  DifficultyBadge,
  DrawBanner,
  EventCard,
  GamingBackground,
  LeaderboardRow,
  LoadoutSlot,
  MasteryProgress,
  MatchStatusIndicator,
  OpponentCard,
  PlayerCard,
  PowerUpCard,
  RankBadge,
  RankEmblem,
  ranks,
  RoundIndicator,
  ScoreDisplay,
  TimerDisplay,
  VersusIndicator,
  VictoryBanner,
  XPProgress,
  type Rank,
} from "../components/gaming";
import {
  ContentSection,
  FlexLayout,
  GamingPanel,
  PageContainer,
  ResponsiveGrid,
  ResponsiveStack,
  ScrollContainer,
} from "../components/layout";
import { exampleAnswers, samplePlayers, worldLabels } from "./design-fixtures";
import "../design-system/components.css";
import "./showcase.css";

const nav = [
  { id: "marke", label: "Marke & Farben", icon: Palette },
  { id: "komponenten", label: "UI-Komponenten", icon: Component },
  { id: "arena", label: "Gaming", icon: Gamepad2 },
  { id: "raenge", label: "Ränge", icon: Shield },
  { id: "welten", label: "Wissenswelten", icon: Globe2 },
];
const colors = [
  ["Violett", "primary", "#8B5CF6"],
  ["Cyan", "secondary", "#22D3EE"],
  ["Indigo", "interactive", "#6366F1"],
  ["Hintergrund", "background", "#080B14"],
  ["Oberfläche", "surface", "#101522"],
  ["Karte", "card", "#151B2B"],
] as const;

function ArenaMark() {
  return (
    <svg
      className="showcase-arena-art"
      viewBox="0 0 510 375"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id="arena-edge"
          x1="80"
          y1="260"
          x2="430"
          y2="70"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#8b5cf6" stopOpacity=".25" />
          <stop offset=".5" stopColor="#a887fe" />
          <stop offset="1" stopColor="#22d3ee" stopOpacity=".65" />
        </linearGradient>
        <radialGradient id="arena-light">
          <stop stopColor="#562ac2" stopOpacity=".4" />
          <stop offset="1" stopColor="#24154a" stopOpacity="0" />
        </radialGradient>
        <linearGradient
          id="arena-mark"
          x1="187"
          y1="235"
          x2="326"
          y2="108"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#7045e2" />
          <stop offset=".65" stopColor="#b99dff" />
          <stop offset="1" stopColor="#eee2ff" />
        </linearGradient>
      </defs>
      <ellipse cx="258" cy="185" rx="235" ry="175" fill="url(#arena-light)" />
      <g stroke="url(#arena-edge)">
        <path
          opacity=".3"
          d="M255 9 409 95v181l-154 88-155-88V95zM255 32l133 76v155l-133 77-134-77V108z"
        />
        <path opacity=".52" d="m255 56 110 64v131l-110 64-111-64V120z" />
        <path
          opacity=".65"
          fill="#171229"
          fillOpacity=".7"
          d="m255 80 92 53v105l-92 54-93-54V133z"
        />
        <path
          opacity=".4"
          d="M93 95H60L29 63H4m410 33h31l31-33h30M101 276H61l-24 28H8m399-28h34l28 28h34M55 184h86m226 0h83"
        />
        <path
          opacity=".35"
          strokeDasharray="4 8"
          d="M255 7v72m0 212v79M101 96l60 37m186 105 63 38M100 275l62-37m185-105 63-37"
        />
        <circle cx="256" cy="185" r="154" opacity=".38" strokeDasharray="2 7" />
        <circle cx="256" cy="185" r="132" opacity=".26" />
      </g>
      <g fill="#a88bff">
        <circle cx="60" cy="96" r="3" />
        <circle cx="442" cy="276" r="3" />
        <circle cx="255" cy="315" r="3" />
        <circle cx="144" cy="119" r="3" />
      </g>
      <g fill="#55e3fc">
        <circle cx="448" cy="184" r="3" />
        <circle cx="389" cy="108" r="3" />
        <circle cx="255" cy="56" r="3" />
        <circle cx="122" cy="263" r="2" />
      </g>
      <path
        fill="#5133a0"
        opacity=".48"
        d="M181 235v-80l25-21 49 44 49-44 25 21v80h-32v-52l-42 38-42-38v52z"
      />
      <path
        fill="url(#arena-mark)"
        d="M181 225v-80l25-21 49 44 49-44 25 21v80h-32v-52l-42 38-42-38v52z"
      />
      <path fill="#71f0fa" d="m255 103 13 12-13 12-13-12z" />
    </svg>
  );
}

function Controls() {
  const [value, setValue] = useState(64);
  const [toast, setToast] = useState<string>();
  const [overlay, setOverlay] = useState<
    "dialog" | "modal" | "drawer" | "confirm"
  >();
  const [pending, setPending] = useState(false);
  useEffect(() => {
    if (!pending) return;
    const timer = window.setTimeout(() => setPending(false), 800);
    return () => window.clearTimeout(timer);
  }, [pending]);
  const close = () => setOverlay(undefined);
  const announce = (message: string) => setToast(message);
  return (
    <ContentSection id="komponenten" title="UI-Komponenten">
      <ResponsiveGrid>
        <Card>
          <h3>Schaltflächen</h3>
          <FlexLayout>
            <Button onClick={() => announce("Primäraktion ausgeführt.")}>
              Primär <ArrowRight size={15} />
            </Button>
            <Button
              variant="secondary"
              onClick={() => announce("Sekundäraktion ausgeführt.")}
            >
              Sekundär
            </Button>
            <Button
              variant="action"
              onClick={() => announce("Gaming-Aktion ausgeführt.")}
            >
              <Zap size={15} /> Gaming-Aktion
            </Button>
            <Button
              variant="outline"
              onClick={(event) => {
                event.currentTarget.focus();
                setOverlay("drawer");
              }}
            >
              Drawer öffnen
            </Button>
            <Button
              variant="ghost"
              onClick={(event) => {
                event.currentTarget.focus();
                setOverlay("dialog");
              }}
            >
              Dialog öffnen
            </Button>
            <Button
              variant="danger"
              onClick={(event) => {
                event.currentTarget.focus();
                setOverlay("confirm");
              }}
            >
              Zurücksetzen
            </Button>
            <Button disabled>Deaktiviert</Button>
            <Button loading={pending} onClick={() => setPending(true)}>
              {pending ? "Lädt" : "Laden zeigen"}
            </Button>
            <IconButton
              label="Meldung anzeigen"
              variant="outline"
              onClick={() => announce("Meldung ausgelöst.")}
            >
              <Sparkles size={17} />
            </IconButton>
            <Tooltip
              text="Dieses Beispiel zeigt den Tastaturfokus."
              label="Hinweis zum Fokus"
            >
              <CircleHelp size={17} />
            </Tooltip>
          </FlexLayout>
        </Card>
        <Card>
          <h3>Systemzustände</h3>
          <ResponsiveStack>
            <FlexLayout>
              <StatusBadge tone="success">Verfügbar</StatusBadge>
              <StatusBadge tone="warning">Verzögert</StatusBadge>
              <StatusBadge tone="danger">Nicht erreichbar</StatusBadge>
            </FlexLayout>
            <ProgressBar label="Fortschritt" value={value} />
            <FlexLayout>
              <CircularProgress label="Fortschritt im Kreis" value={value} />
              <StatusBadge tone="info">Information</StatusBadge>
              <CategoryBadge slug="technologie">Technologie</CategoryBadge>
            </FlexLayout>
          </ResponsiveStack>
        </Card>
      </ResponsiveGrid>
      <ResponsiveGrid>
        <Card>
          <h3>Formulare</h3>
          <ResponsiveStack>
            <TextInput
              label="Spielername"
              placeholder="BrainStorm"
              hint="Verwende einen Namen deiner Wahl."
            />
            <PasswordInput
              label="Passwort"
              autoComplete="new-password"
              placeholder="Passwort eingeben"
            />
            <SearchInput label="Suche" placeholder="Kategorie suchen" />
            <Textarea label="Notiz" rows={2} placeholder="Notiz schreiben" />
            <Select label="Region" defaultValue="eu">
              <option value="eu">Europa</option>
              <option value="na">Nordamerika</option>
            </Select>
            <FlexLayout>
              <Checkbox label="Benachrichtigungen" defaultChecked />
              <Switch label="Effekte" defaultChecked />
            </FlexLayout>
            <fieldset>
              <legend>Modus</legend>
              <FlexLayout>
                <Radio name="mode" label="Solo" defaultChecked />
                <Radio name="mode" label="Team" />
              </FlexLayout>
            </fieldset>
            <Slider
              label="Intensität"
              min={0}
              max={100}
              value={value}
              onChange={(event) => setValue(event.currentTarget.valueAsNumber)}
            />
          </ResponsiveStack>
        </Card>
        <Card>
          <h3>Interaktion</h3>
          <ResponsiveStack>
            <Tabs
              label="Beispielansichten"
              tabs={[
                {
                  label: "Übersicht",
                  content: (
                    <p className="ds-muted">
                      Verwende die Pfeiltasten, um zwischen den Ansichten zu
                      wechseln.
                    </p>
                  ),
                },
                {
                  label: "Details",
                  content: <p>Technische Details der Beispielansicht.</p>,
                },
              ]}
            />
            <FlexLayout>
              <Dropdown
                label="Aktionen"
                choices={[
                  {
                    label: "Toast auslösen",
                    select: () => announce("Aus dem Dropdown ausgelöst."),
                  },
                  { label: "Modal öffnen", select: () => setOverlay("modal") },
                ]}
              />
              <ContextMenu
                label="Kontextaktionen"
                choices={[
                  {
                    label: "Details öffnen",
                    select: () => setOverlay("drawer"),
                  },
                ]}
              />
            </FlexLayout>
            <Accordion title="Komponentenhinweis">
              <p>
                Die Darstellung verwendet gemeinsame Tokens und native
                Steuerelemente.
              </p>
            </Accordion>
            <Alert title="Beispiel für einen Fehler" tone="danger">
              Überprüfe die Eingabe und versuche es erneut.
            </Alert>
            <Skeleton />
            <FlexLayout>
              <Spinner />
              <AvatarGroup names={["BrainStorm", "QuizReaper", "Orbit"]} />
            </FlexLayout>
            <Button
              variant="secondary"
              onClick={() => announce("Entwicklungsbeispiel gespeichert.")}
            >
              Toast anzeigen
            </Button>
          </ResponsiveStack>
        </Card>
      </ResponsiveGrid>
      <ResponsiveGrid compact>
        <Card>
          <LoadingState title="Wird geladen">
            Die Daten werden abgerufen.
          </LoadingState>
        </Card>
        <Card>
          <EmptyState title="Noch keine Einträge">
            Hier erscheinen die verfügbaren Inhalte.
          </EmptyState>
        </Card>
        <Card>
          <ErrorState title="Abruf fehlgeschlagen">
            Der Dienst hat einen Fehler gemeldet.
          </ErrorState>
        </Card>
        <Card>
          <OfflineState title="Offline">
            Die Verbindung ist unterbrochen.
          </OfflineState>
        </Card>
        <Card>
          <MaintenanceState title="Wartung">
            Der Dienst ist vorübergehend pausiert.
          </MaintenanceState>
        </Card>
        <Card>
          <ComingSoonState title="In Vorbereitung">
            Dieses Beispiel zeigt einen angekündigten Inhalt.
          </ComingSoonState>
        </Card>
      </ResponsiveGrid>
      <Dialog open={overlay === "dialog"} close={close} title="Dialogbeispiel">
        <p>Schliesse den Dialog mit Escape oder über die Schaltfläche.</p>
      </Dialog>
      <Modal open={overlay === "modal"} close={close} title="Modalbeispiel">
        <p>Der Hintergrund bleibt gesperrt, solange das Modal geöffnet ist.</p>
      </Modal>
      <Drawer open={overlay === "drawer"} close={close} title="Details">
        <p>Diese Seitenleiste öffnet sich als fokussierte Ansicht.</p>
      </Drawer>
      <ConfirmationDialog
        open={overlay === "confirm"}
        close={close}
        confirm={() => {
          setValue(64);
          announce("Intensität zurückgesetzt.");
        }}
        title="Intensität zurücksetzen?"
      >
        <p>Der Regler wird auf 64 % zurückgesetzt.</p>
      </ConfirmationDialog>
      <Toast message={toast} dismiss={() => setToast(undefined)} />
    </ContentSection>
  );
}

function Arena() {
  const [answer, setAnswer] = useState(0);
  const [equipped, setEquipped] = useState(false);
  const group = useId();
  const { challenger, opponent } = samplePlayers;
  return (
    <ContentSection id="arena" title="Gaming-Komponenten">
      <GamingPanel>
        <FlexLayout>
          <MatchStatusIndicator status="live" />
          <RoundIndicator current={3} total={5} />
          <ConnectionIndicator status="online" />
        </FlexLayout>
        <div className="showcase-versus">
          <PlayerCard {...challenger} />
          <VersusIndicator />
          <OpponentCard {...opponent} />
        </div>
        <div className="showcase-scores">
          <ScoreDisplay score={challenger.score} label={challenger.name} />
          <TimerDisplay seconds={26} />
          <ScoreDisplay score={opponent.score} label={opponent.name} />
        </div>
        <Divider />
        <fieldset className="ds-stack">
          <legend>Beispielantwort wählen</legend>
          <FlexLayout>
            {(["EASY", "MEDIUM", "HARD", "EXPERT"] as const).map((level) => (
              <DifficultyBadge key={level} level={level} />
            ))}
          </FlexLayout>
          <ResponsiveGrid compact>
            {exampleAnswers.map((text, index) => (
              <AnswerOption
                key={text}
                group={group}
                keyLabel={String.fromCharCode(65 + index)}
                select={() => setAnswer(index)}
                selected={answer === index}
              >
                {text}
              </AnswerOption>
            ))}
          </ResponsiveGrid>
        </fieldset>
      </GamingPanel>
      <ResponsiveGrid compact>
        <PowerUpCard
          name="Fokus"
          description="Beispielgrafik für einen Ausrüstungsgegenstand."
        />
        <GamingCard>
          <h3>Loadout</h3>
          <LoadoutSlot
            label={equipped ? "Fokus ausgerüstet" : "Fokus auswählen"}
            occupied={equipped}
            choose={() => setEquipped(!equipped)}
          />
        </GamingCard>
        <StatCard
          label="Beispielpunkte"
          value="2’450"
          detail="Arena-Vorschau"
        />
        <Card>
          <h3>Fortschritt</h3>
          <XPProgress value={72} />
          <MasteryProgress value={36} />
        </Card>
        <AchievementCard
          title="Neugier"
          description="Beispiel für eine Errungenschaft."
        />
        <EventCard
          title="Strategieabend"
          description="Beispiel für eine Veranstaltung."
        />
      </ResponsiveGrid>
      <ResponsiveGrid compact>
        <VictoryBanner>Beispielergebnis</VictoryBanner>
        <DefeatBanner>Beispielergebnis</DefeatBanner>
        <DrawBanner>Beispielergebnis</DrawBanner>
      </ResponsiveGrid>
      <Card>
        <ScrollContainer label="Beispiel-Platzierungen">
          <table className="ds-table">
            <caption>Beispiel-Platzierungen</caption>
            <thead>
              <tr>
                <th scope="col">Platz</th>
                <th scope="col">Spieler</th>
                <th scope="col">Rang</th>
                <th scope="col">Punkte</th>
              </tr>
            </thead>
            <tbody>
              <LeaderboardRow position={1} {...challenger} />
              <LeaderboardRow position={2} {...opponent} />
            </tbody>
          </table>
        </ScrollContainer>
      </Card>
    </ContentSection>
  );
}

export default function Showcase() {
  return (
    <div className="showcase">
      <a className="showcase-skip" href="#design-content">
        Zum Inhalt springen
      </a>
      <header className="showcase-header">
        <a
          className="showcase-logo"
          href="/system"
          aria-label="MINDCLASH Systemstatus"
        >
          <picture>
            <source
              media="(max-width: 480px)"
              srcSet="/branding/mindclash-symbol.svg"
            />
            <img src="/branding/mindclash-horizontal.svg" alt="MINDCLASH" />
          </picture>
        </a>
        <div className="showcase-top-right">
          <span>
            <RadioTower size={14} aria-hidden="true" /> Entwicklungsansicht
          </span>
          <a href="/system">
            <ArrowLeft size={14} aria-hidden="true" /> Systemstatus
          </a>
        </div>
      </header>
      <PageContainer>
        <div className="showcase-layout">
          <aside className="showcase-nav">
            <nav aria-label="Designsystem-Abschnitte">
              <div className="showcase-nav-label">
                <Layers3 size={15} /> Designsystem
              </div>
              {nav.map(({ id, label, icon: Icon }) => (
                <a key={id} href={"#" + id}>
                  <Icon size={17} aria-hidden="true" />
                  {label}
                </a>
              ))}
            </nav>
          </aside>
          <main className="showcase-main" id="design-content">
            <div className="showcase-hero">
              <div className="showcase-hero-copy">
                <div className="showcase-label">
                  <Component size={15} aria-hidden="true" /> MINDCLASH
                  Designsystem
                </div>
                <h1>
                  Wissen trifft
                  <br />
                  <em>Strategie.</em>
                </h1>
                <p>Dein Wissen. Deine Strategie. Deine Dominanz.</p>
                <a className="ds-button ds-button--primary" href="#komponenten">
                  Komponenten ansehen{" "}
                  <ArrowDownRight size={16} aria-hidden="true" />
                </a>
              </div>
              <ArenaMark />
            </div>
            <p className="showcase-fixture">
              <Boxes size={15} aria-hidden="true" /> Entwicklungs-Fixtures für
              Darstellung und Interaktion
            </p>
            <ContentSection id="marke" title="Marke & Farben">
              <div className="showcase-swatches">
                {colors.map(([label, token, hex]) => (
                  <div className="showcase-swatch" key={token}>
                    <div style={{ background: `var(--${token})` }} />
                    <span>
                      {label}
                      <code>{hex}</code>
                    </span>
                  </div>
                ))}
              </div>
              <ResponsiveGrid>
                <Card>
                  <h3>Logovarianten</h3>
                  <div className="showcase-logos">
                    <img
                      src="/branding/mindclash-symbol.svg"
                      alt="Markensymbol"
                    />
                    <img
                      src="/branding/mindclash-horizontal.svg"
                      alt="Horizontales Logo"
                    />
                    <img
                      src="/branding/mindclash-mono.svg"
                      alt="Monochromes Logo"
                    />
                  </div>
                </Card>
                <Card>
                  <h3>Typografie</h3>
                  <div className="showcase-type">
                    <strong>Strategie</strong>
                    <p>Klare Beschriftungen und ruhige Lesetexte.</p>
                    <span>
                      <kbd>ESC</kbd> <b>02:45</b> <b>2’450</b>
                    </span>
                  </div>
                </Card>
              </ResponsiveGrid>
              <ResponsiveGrid compact>
                <GamingBackground variant="plain">Standard</GamingBackground>
                <GamingBackground variant="grid">Raster</GamingBackground>
                <GamingBackground>Arena</GamingBackground>
                <GamingBackground variant="world" slug="mystery">
                  Wissenswelt
                </GamingBackground>
              </ResponsiveGrid>
            </ContentSection>
            <Controls />
            <Arena />
            <ContentSection id="raenge" title="Rangabzeichen">
              <div className="showcase-ranks">
                {(Object.keys(ranks) as Rank[]).map((rank) => (
                  <Card key={rank}>
                    <RankEmblem rank={rank} size={74} />
                    <RankBadge rank={rank} />
                  </Card>
                ))}
              </div>
            </ContentSection>
            <ContentSection id="welten" title="24 Wissenswelten">
              <ResponsiveGrid compact>
                {Object.entries(worldLabels).map(([slug, title]) => (
                  <CategoryCard key={slug} slug={slug} title={title} />
                ))}
                <CategoryCard
                  slug="unbekannt"
                  title="Neutrales Theme"
                  description="Für neue Kategorien ohne eigenes Theme."
                />
              </ResponsiveGrid>
            </ContentSection>
          </main>
        </div>
      </PageContainer>
      <footer className="showcase-footer">
        <Swords size={14} aria-hidden="true" /> MINDCLASH{" "}
        <span>Designsystem</span>
      </footer>
    </div>
  );
}
