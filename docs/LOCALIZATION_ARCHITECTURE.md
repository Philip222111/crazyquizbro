# Lokalisierung in MINDCLASH

## Auswahl und Speicherung

`packages/shared/src/locales.ts` definiert en, de, fr, it, es und pt. Neue Konten erhalten den bei der Registrierung ausgewählten Wert oder en. PostgreSQL verwendet denselben Standard. Migration 009 ändert den Default für neue Zeilen. Beim Lesen kann ein historischer Sprachwert wie de-CH seiner Hauptsprache zugeordnet werden. Schreibzugriffe auf die Kontoeinstellung validieren den exakten Sprachcode.

`LanguageProvider` setzt die Sprache des Dokuments und aktualisiert die React-Oberfläche. Gäste speichern sie unter `mindclash.locale`. Angemeldete Benutzer speichern über den bestehenden Profilendpunkt mit Sitzungsprüfung und optimistischer Versionskontrolle. Ein zweites Gerät erhält den Wert aus dem Konto. Ein fehlgeschlagener Schreibzugriff wird angezeigt. Ein natives Auswahlfeld liefert Fokus, Tastaturbedienung, mobil geräteeigene Auswahl und den ausgewählten Eintrag.

## Kataloge und dynamische Daten

Die Webtexte liegen unter `apps/web/src/i18n/locales`, Bottexte unter `bots`. Die Kategorieübersetzungen liegen unter `categories`. Die 24 Wissenswelten und 72 Unterkategorien verwenden stabile Slugs. Der Kategoriebaum speichert die API-Daten im Cache und erzeugt die sprachabhängige Ansicht daraus. Individuell geänderte Namen und Beschreibungen aus der Redaktion behalten ihren Wortlaut. Die Anwendung verwendet dieselben Themen-IDs für Auswahl, Profile, Training und Statistiken. Technische Fehlercodes und Audit-Identitäten sind sprachunabhängig.

Die sieben Arten von Authentifizierungs- und Sicherheits-E-Mails verwenden eigene Serverkataloge unter `apps/server/src/auth/mail`. Empfänger, Linkziel, Token-Gültigkeit und Zustellweg stammen aus den vorhandenen Kontovorgängen. Die Sprache richtet sich nach der gespeicherten Kontoeinstellung oder der Auswahl bei der Registrierung.

Die lokale Redaktion trennt Eingabewerte und Anzeigetexte. Ein Sprachwechsel aktualisiert Formatnamen, Schwierigkeitsstufen, Versionsstatus, Quellenstatus und Prüfbefunde, während das Formular die Werte für die API und den Wortlaut des Entwurfs erhält. Benutzerdefinierte Kategorienamen bleiben über ihren Slug vom übersetzten Standardnamen unterscheidbar. Strukturfehler entstehen pro Prüfvorgang mit der Zod-Fehlerkarte der aktiven Sprache. Die Einstellung eines Redakteurs beeinflusst dadurch keine parallele Prüfung in einer anderen Sprache.

Die Suche im Wissensuniversum normalisiert Akzente in Suchbegriffen, Kategorienamen und Hervorhebungen auf dieselbe Weise. Die deutsche Suche unterstützt Schreibweisen wie `kueche` für `Küche`. Die spanische Suche findet `pingüino` auch mit `pinguino`. Die alphabetische Ansicht verwendet die Sortierung der aktiven Sprache.

## Fragen während eines Matches

Die Pakete enthalten die fertigen Texte, Optionen und Erklärungen. Der Import prüft die sechs Sprachfassungen und die Zuordnung ihrer Antworten. Für ein internationales Multiple-Choice-Match speichert die Datenbank die ausgewählte Revision und ihre kanonischen Antwortidentitäten. Ein Spieler kann seine Oberflächensprache ändern, seine bereits gezogene Frage und deren Antwortschlüssel bleiben an den Snapshot gebunden. [Redaktions- und Veröffentlichungsregeln](QUESTION_TRANSLATION_WORKFLOW.md)

## Abnahme

Die technische Vollständigkeit eines Katalogs bezieht sich auf seine registrierten Schlüssel. Fachliche Gleichwertigkeit, Vollständigkeit einer Ansicht und Freigabe einer konkreten Sprachrevision erfordern eigene Nachweise. Der Abnahmebericht nennt je Prüfung den beobachteten Stand. [Abnahme](acceptance/TASK_19_2_D_UI.md)
