# Audit-Protokoll

Das Protokoll enthält Zeitpunkt, Akteur, Aktion, Ressource, Ressourcen-ID, Begründung und bei API-Aktionen die serverseitige Request-ID. Es hält erfolgreiche Änderungen fest. Der Audit-Insert ist Teil derselben PostgreSQL-Transaktion. Fehler beim Eintrag verhindern die Änderung. Die Anwendung bietet ausschliesslich lesende Audit-Endpunkte an. Operatoren mit Datenbank-Schreibrechten bleiben ausserhalb dieser Schutzgrenze. Export, Aufbewahrungsfrist und kryptografische Verkettung gehören zur späteren Betriebsfreigabe.
