# Spiel im eigenen Docker-Container starten

Das Spiel läuft als **eigenes Compose-Projekt `schach`**, getrennt von der Web-App,
die schon auf dem Server läuft:

| Was | Name | Kollisionsfrei, weil |
|---|---|---|
| Compose-Projekt | `schach` | eigener Projektname, `docker compose` fasst nur diese Container an |
| Container | `schach-game` | eigener Name |
| Netzwerk | `schach-net` | eigenes Bridge-Netz, keine Verbindung zu anderen Containern |
| Volume | `schach-data` | eigene Spielstände |
| Port | `8090` (änderbar in `.env`) | nur dieser eine Host-Port wird belegt |
| Ressourcen | max. 512 MB RAM, 0,5 CPU | die andere App behält genug Luft (VPS hat 1 CPU / 4 GB) |

## 1. Voraussetzungen prüfen (nur lesen)

Per SSH auf dem Server:

```bash
docker --version && docker compose version   # Docker + Compose vorhanden?
sudo ss -tlnp | grep ':8090 '                 # keine Ausgabe = Port 8090 ist frei
docker ps --format '{{.Names}}\t{{.Ports}}'   # was läuft schon?
```

Ist 8090 belegt, in Schritt 2 einfach einen anderen freien Port in `.env` eintragen.
Fehlt Docker: `curl -fsSL https://get.docker.com | sh` (installiert Docker Engine + Compose-Plugin).

## 2. Einmalig einrichten

```bash
sudo mkdir -p /opt/schach && sudo chown "$USER" /opt/schach
git clone https://github.com/saftschinken/Schach-Aufbauspiel.git /opt/schach
cd /opt/schach
cp .env.example .env          # Port/Bind-Adresse bei Bedarf anpassen
```

## 3. Starten

```bash
cd /opt/schach
docker compose up -d --build
docker compose ps             # Status sollte "healthy" werden
```

Dann im Browser: `http://<Server-IP>:8090`

Falls eine Firewall aktiv ist (Hostinger-Firewall oder `ufw`), muss Port 8090/TCP eingehend erlaubt werden.

## 4. Alltag

```bash
cd /opt/schach
git pull && docker compose up -d --build   # neue Version einspielen
docker compose logs -f                     # Logs ansehen
docker compose restart                     # neu starten
docker compose down                        # stoppen (Spielstände im Volume bleiben)
```

Alle Befehle immer im Ordner `/opt/schach` ausführen. Dann betreffen sie nur das Schachspiel,
nie die andere App.

## Später: eigene Domain mit HTTPS

Statt `IP:8090` kann das Spiel unter einer (Sub-)Domain laufen, z. B. `schach.deine-domain.de`.
Dazu in `.env` `GAME_BIND=127.0.0.1` setzen und im **bestehenden** Reverse Proxy einen
zusätzlichen Eintrag auf `127.0.0.1:8090` anlegen. Das ist eine Änderung an der anderen App
und wird erst nach Absprache gemacht.
