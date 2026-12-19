# Tägliche Rätsel: EXIT & English Wordle 🚪🟩

Zwei eigenständige Spiele in einem Repository – ohne Build und ohne externe Dependencies.

## EXIT – Das tägliche Zimmer 🚪

**Worträtsel trifft Escape-Room: jeden Tag ein neues Zimmer, das du nur mit Worträtseln verlassen kannst.**

Du bist in einem Raum eingesperrt (Hexenküche, Observatorium, Schatzschiff …). Um zu entkommen, musst du **drei Spuren** verfolgen:

| Rätseltyp | Mechanik |
|---|---|
| 📝 **Text-Rätsel** | Klassische Knobelfragen mit Texteingabe |
| 🔢 **Geheimcode** | Zahlenreihen entschlüsseln (A = 1, B = 2 … Z = 26) |
| 🍜 **Silben- / Buchstaben-Puzzle** | Durcheinandergewürfelte Teile zusammensetzen |
| 🟩 **Wortschloss** | Wordle-Mechanik: 5 Buchstaben, 5 Versuche, farbiges Feedback + Tastatur |

Jede gelöste Spur liefert **eine Ziffer**. Aus allen drei Ziffern besteht der **Code des Zahlenschlosses** an der Ausgangstür – erst damit ist der Raum geknackt. 🔓

- **7 Räume** wechseln sich täglich ab – jede Woche ein neuer Zyklus
- **Streak** zählt aufeinanderfolgende Tage mit erfolgreicher Flucht
- Spielstand wird im `localStorage` gespeichert – du kannst jederzeit weitermachen
- Am Wortschloss scheitern? Kein Game over: Die Lösung wird gezeigt, die Spur geht weiter

## English Wordle – 7 Letters 🟩

Das klassische **englische Wordle mit sieben statt fünf Buchstaben**, als eigener Spielmodus unter [`wordle.html`](wordle.html).

- Jeden Tag ein neues englisches Wort mit **7 Buchstaben**, weltweit einheitlich um **00:00 UTC** gewechselt
- **6 Versuche** und farbiges Feedback wie bei Wordle
- Englisches QWERTY-Layout auf dem Bildschirm plus physische Tastatur
- Korrekte Behandlung wiederholter Buchstaben
- Ratewörter werden gegen eine integrierte englische Wortliste geprüft
- Statistik, Win Rate, Streak und teilbares Ergebnis mit Emoji-Raster
- Spielstand und Statistik bleiben nach einem Neuladen erhalten

Über den Link **„English Wordle · 7 letters“** auf der STARTSEITE erreichbar; von dort führt ein Link zurück zu EXIT.

## Technik

- Reines HTML/CSS/JavaScript, responsiv für Handy & Desktop
- `index.html`: EXIT-Spiel
- `wordle.html`: englisches Wordle mit 7 Buchstaben
- Keine Packages, kein Build, keine Laufzeit-Abhängigkeiten
- Tägliche Wörter werden deterministisch aus dem UTC-Datum abgeleitet

## Lokal starten

Einfach `index.html` oder `wordle.html` im Browser öffnen, oder:

```bash
python3 -m http.server 8000
# EXIT:         http://localhost:8000/
# English Wordle: http://localhost:8000/wordle.html
```

## Online

Läuft via GitHub Pages unter `https://<user>.github.io/taegliches-raetsel/`
(Settings → Pages → Deploy from a branch → `main` / `/ (root)`).

Das englische Wordle ist dann unter `https://<user>.github.io/taegliches-raetsel/wordle.html` erreichbar.
