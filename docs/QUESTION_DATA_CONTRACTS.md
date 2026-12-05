# Datenverträge und REST API

Redaktionelle Payloads verwenden das diskriminierte Schema Version 1 in `packages/shared/src/questions.ts`. PostgreSQL speichert das typisierte JSON neben den bestehenden Referenzen auf Kategorie, Optionen, Quellen und Prüfungen. Interne Verträge führen die Lösungen, öffentliche Verträge projizieren ausschliesslich freigegebene Felder.

Unter `/api/v1/admin/questions` stehen Liste und Anlage, Detail, PATCH des Entwurfs, Historie, historische Fassung und `POST :id/decision` bereit. `POST validate` prüft Qualität und Duplikate. `POST import/preview`, `POST import/confirm`, `POST export` und `POST bulk/submit` bedienen den Austausch und die Stapelprüfung. `GET coverage`, `GET statistics` und `GET targets` verwenden aggregierte beziehungsweise begrenzte Daten. Planer ändern Zielmengen über `PATCH targets`. Versions- und Lösungsdaten erfordern `questions.read`.
