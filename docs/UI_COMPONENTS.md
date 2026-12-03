# UI- und Gaming-Komponenten

Die Bibliothek liegt in `apps/web/src/components`. Die Darstellung benötigt `design-system/tokens.css` und `design-system/components.css`. Die Typen folgen React-Props und schränken Varianten auf die implementierten Werte ein.

| Gruppe      | Exporte und wichtige Props                                                                                                                                                                                                                                                                |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Aktionen    | `Button` bietet `variant`, `loading` und native Button-Props. `IconButton` erfordert `label`. Varianten sind primary, secondary, ghost, outline, danger und action.                                                                                                                       |
| Formulare   | `TextInput`, `PasswordInput`, `SearchInput`, `Textarea` und `Select` unterstützen Label, Hinweis, Fehler sowie native Eingabe-Props. `Checkbox`, `Radio`, `Switch` und `Slider` folgen den nativen Werte- und Change-Verträgen.                                                           |
| Information | `Card`, `GamingCard`, `StatCard`, `StatusBadge`, `CategoryBadge`, `RankBadge`, `Tooltip`, `ProgressBar`, `CircularProgress`, `Avatar`, `AvatarGroup`, `Divider`, `Skeleton` und `Spinner` kapseln visuelle Varianten und zugängliche Labels. Fortschrittswerte liegen zwischen 0 und 100. |
| Overlays    | `Dialog`, `Modal` und `Drawer` erhalten `open`, `close`, `title` und Inhalt. `ConfirmationDialog` führt zusätzlich den erzeugerseitigen `confirm`-Callback aus.                                                                                                                           |
| Interaktion | `Dropdown` und `ContextMenu` erhalten beschriftete Aktionen. `Tabs` erhält geordnete Tab-Inhalte und einen Namen. `Accordion` verwendet eine native aufklappbare Beschreibung. `Toast` erhält eine Meldung und Schliessaktion. `Alert` zeigt Titel, Inhalt und Statusrolle visuell an.    |
| Zustände    | `LoadingState`, `EmptyState`, `ErrorState`, `OfflineState`, `MaintenanceState` und `ComingSoonState` akzeptieren Titel, Beschreibung und optionale Aktion.                                                                                                                                |
| Layout      | `PageContainer`, `ContentSection`, `ResponsiveGrid`, `FlexLayout`, `GamingPanel`, `ScrollContainer` und `ResponsiveStack` begrenzen Inhalte oder platzieren Kindkomponenten.                                                                                                              |

## Gaming

- `PlayerCard` und `OpponentCard` erhalten Name, Rang und optionale Avatar-URL. `VersusIndicator`, `ScoreDisplay`, `TimerDisplay` und `RoundIndicator` stellen Vergleich und numerische Werte dar.
- `CategoryCard` greift über `slug` auf das Theme zu. `DifficultyBadge` erhält EASY, MEDIUM, HARD oder EXPERT.
- `AnswerOption` ist eine kontrollierte Radio-Auswahl mit Gruppenname, Tastenhinweis, Auswahlzustand und Callback. `PowerUpCard` zeigt Name, Beschreibung und optionales Symbol. `LoadoutSlot` nimmt Belegungszustand und Auswahl-Callback an.
- `RankEmblem`, `XPProgress` und `MasteryProgress` zeigen Rang oder Prozentwert. `MatchStatusIndicator` und `ConnectionIndicator` erhalten typisierte Zustände.
- `VictoryBanner`, `DefeatBanner`, `DrawBanner`, `LeaderboardRow`, `AchievementCard` und `EventCard` stellen übergebene Inhalte dar.

Das Showcase-Beispiel führt nur lokale UI-Interaktionen aus. In der späteren Anwendung sind Scores, Timer, Rang und Ergebnisse Daten des Servers.
