# Schach-Aufbauspiel

Browser-Spiel aus zwei Teilen:

1. **Aufbau**: Ressourcen sammeln, Gebäude verbessern, eine Wirtschaft aufbauen.
2. **Kampf**: rundenbasiert gegen andere Spieler, mit Einheiten, die wie Schachfiguren ziehen.

Aktuell enthält das Repo einen kleinen Platzhalter-Server (`server/index.js`) und die Docker-Umgebung.
Anleitung zum Starten auf dem Server: [deploy/ANLEITUNG.md](deploy/ANLEITUNG.md).

Lokal ohne Docker: `npm start`, dann http://localhost:3000 öffnen.

## Spiel-Prototyp (`public/spiel/`)

Zusammenhängender Prototyp mit beiden Kernmechaniken. Starten mit `npm start`, dann http://localhost:3000/spiel/ öffnen.

- **Dorf**: gezeichnete Dorfansicht, jedes Gebäude verändert sich sichtbar mit der Stufe (Baugerüst, Bau-Animation, Effekte). Holz, Stein und Erz, Lagerlimit, Bevölkerung.
- **Einheiten je Gebäude**: Kaserne bildet Fußvolk, Schießstand Bogenschützen, Reitstall Kavallerie, Gardehalle die Garde aus.
- **Weltkarte**: sechs KI-Dörfer, Heer marschiert hin, bei Ankunft startet die Schlacht, mit Beute und Überlebenden geht es heim.
- **Kampf**: 8x8-Schachbrett, Regel „Gefecht“ (Angriff/Leben), KI-Gegner.

Dateien: `index.html`, `style.css`, `js/` (data, state, art, battle, village, world, main). `node tools/bundle.js out.html` packt alles in eine einzelne HTML-Datei.
