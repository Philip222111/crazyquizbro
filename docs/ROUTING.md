# Routing

React Router lädt die gemeinsame Seitenkomponente bei Bedarf. Der Katalog in `apps/web/src/app/catalog.ts` bestimmt Pfade und Titel. Browser-Verlauf, direkte Links und Neuladen funktionieren mit SPA-Fallback auf `index.html`. Bei einer Bereitstellung muss der Webserver diese Umschreibung für Frontendpfade unterstützen.

| Bereich | Produktionspfade |
| --- | --- |
| Spielen | `/`, `/play`, `/universe`, `/training` |
| Kategoriedetails | `/universe/:categorySlug` mit verschachtelten Unterkategorie-Slugs |
| Wettbewerb | `/leaderboards`, `/statistics`, `/achievements` |
| Community | `/friends`, `/clans`, `/messages`, `/events` |
| Entdecken | `/laboratory`, `/shop` |
| Persönlich | `/profile`, `/profile/:username`, `/inventory`, `/settings` |
| Spielmodi unter `/play/` | `duel`, `casual`, `conquest`, `royale`, `team`, `speedrun`, `boss-raid`, `private`, `bots` |
| Konto | `/login`, `/register`, `/forgot-password`, `/reset-password` |
| System | `/system`, `/maintenance`, `/offline`, `/error` |

34 benannte Routen, verschachtelte Kategoriepfade und ein 404-Fallback. Nur der Entwicklungsbuild registriert `/dev/dashboard`, `/dev/design-system` sowie, bei gesetztem `VITE_REALTIME_LAB=true`, `/dev/realtime`.
