# Profilmeldungen und Moderation

Angemeldete Spieler melden sichtbare öffentliche Spielerprofile. Das Redis-Limit und ein partieller eindeutiger Datenbankindex begrenzen wiederholte Eingaben. Meldungen enthalten eine Kategorie und maximal 400 Klartextzeichen. Die administrative Fallansicht gibt die meldende Identität nicht aus.

Ein Fall kann übernommen, gelöst oder abgelehnt werden. Ein Änderungszeitpunkt verhindert überholte Entscheidungen. Moderatoren bearbeiten ihre übernommenen Fälle, Administratoren können offene Bearbeitung übernehmen. Bei einer dokumentierten Entscheidung können Beschreibung, Avatar oder Anzeigename zurückgesetzt werden. Der Profilstand erhält dabei eine neue Revision. Status und Audit werden gemeinsam gespeichert.
