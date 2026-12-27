# Tägliche Rätsel: Zimmer, Wortsieb, Mordogramm & Perfectly Wrong 🚪🟩🔎🎭

Vier eigenständige Spiele in einem Repository. Der Spielbetrieb benötigt keinen Build und keine externen Laufzeit-Abhängigkeiten.

## Das tägliche Zimmer 🚪

**Worträtsel trifft Escape-Room: jeden Tag ein neues Zimmer, das du nur mit Worträtseln verlassen kannst.**

Du bist in einem Raum eingesperrt (Hexenküche, Observatorium, Schatzschiff …). Um zu entkommen, musst du **drei Spuren** verfolgen:

| Rätseltyp | Mechanik |
|---|---|
| 📝 **Text-Rätsel** | Klassische Knobelfragen mit Texteingabe |
| 🔢 **Geheimcode** | Zahlenreihen entschlüsseln (A = 1, B = 2 … Z = 26) |
| 🍜 **Silben- / Buchstaben-Puzzle** | Durcheinandergewürfelte Teile zusammensetzen |
| 🟩 **Wortschloss** | Buchstabenrätsel mit 5 Buchstaben, 5 Versuchen, farbigem Feedback und Tastatur |

Jede gelöste Spur liefert **eine Ziffer**. Aus allen drei Ziffern besteht der **Code des Zahlenschlosses** an der Ausgangstür, erst damit ist der Raum geknackt. 🔓

- **7 Räume** wechseln sich täglich ab, jede Woche ein neuer Zyklus
- **Streak** zählt aufeinanderfolgende Tage mit erfolgreicher Flucht
- Spielstand wird im `localStorage` gespeichert, du kannst jederzeit weitermachen
- Am Wortschloss scheitern? Kein Game over: Die Lösung wird gezeigt, die Spur geht weiter
- **Grafischer Prototyp:** Der Professor erhielt eine illustrierte Inline-SVG-Szene mit markierten Rätselobjekten, Ziffernfunden und einer sich öffnenden Ausgangstür
- **Hilfe im ersten Rätsel:** Drei stufige Tipps und farbiges Buchstabenfeedback ohne leere Felder oder vorgegebene Wortlänge
- **Ziffern nachlesen:** Gelöste Spuren sind im Fortschrittsbalken und in der Professor-Szene anklickbar. Die schreibgeschützte Übersicht zeigt das alte Rätsel und seine Ziffer, ohne die aktuelle Eingabe zu verändern

## Wortsieb: 7 Buchstaben 🟩

Ein deutsches **Worträtsel mit sieben Buchstaben**, als eigener Spielmodus unter [`wordle.html`](wordle.html).

- Jeden Tag ein neues deutsches Wort mit **7 Buchstaben**, weltweit einheitlich um **00:00 UTC** gewechselt
- **7 Versuche** und farbiges Feedback beim Raten
- **Fixierte grüne Positionen:** Richtige Buchstaben werden in den nächsten Reihen automatisch eingesetzt und mit einem Schloss markiert
- **Klare Tastaturregeln:** Graue Tasten sind gesperrt, gelbe bleiben nutzbar; grüne Tasten bleiben für weitere Vorkommen desselben Buchstabens offen
- **Aufgeben bei Festfahren:** Ein Button mit kurzer Rückfrage beendet die Runde als verloren und zeigt die Lösung, ohne die Fixierungsregeln aufzuweichen
- Deutsches QWERTZ-Layout mit Ä/Ö/Ü/ß auf dem Bildschirm plus physische Tastatur
- Korrekte Behandlung wiederholter Buchstaben
- **35.986 akzeptierte Lösungs- und Ratewörter**, darunter 620 Wörter mit ß
- Statistik, Siegquote, Serie und teilbares Ergebnis mit Emoji-Raster
- Spielstand und Statistik bleiben nach einem Neuladen erhalten

Über den Link **„Wortsieb · 7 Buchstaben“** auf der Startseite erreichbar; von dort führt ein Link zurück zum täglichen Zimmer. Quellen, Filterregeln und Grenzen der freien Wortliste sind in [`WORTLISTE.md`](WORTLISTE.md) dokumentiert.

## Mordogramm: Wortcodes & Beweisbilder 🔎

Ein spielbarer Prototyp, der **Kreuzworträtsel und Nonogramme in einen Kriminalfall verzahnt**.

- **3 aufeinander aufbauende Fälle** mit Nonogrammen in 5 × 5, 6 × 6 und 7 × 7
- Richtige Kreuzworträtsel-Lösungen erzeugen über ihre Buchstabensumme **Wortcodes**, die Zeilenhinweise, Spaltenhinweise und Täterakte freischalten
- Nonogramme lassen sich per Klick zwischen leer, gefüllt und ×-Markierung umschalten
- Jedes Beweisbild hat rechnerisch geprüft **genau eine Lösung**
- Das sichtbare Pixelbild und der entschlüsselte Hinweis führen zur abschließenden Anklage
- Tastaturbedienung, responsive Darstellung und lokaler Spielstand im `localStorage`
- Reines HTML/CSS/JavaScript ohne Packages, Build oder externe Laufzeit-Abhängigkeiten

Über den Link **„Mordogramm · Prototyp“** auf der Startseite erreichbar. Die Rätseldaten und die separat prüfbare Spiellogik liegen in [`mordogramm-core.js`](mordogramm-core.js), die Oberfläche in [`mordogramm.html`](mordogramm.html) und [`mordogramm.js`](mordogramm.js).

## Perfectly Wrong: Das glaubwürdige Quizduell 🎭

Ein Link-Spiel für zwei oder mehr Mitspieler nach dem Prinzip, eine möglichst glaubwürdige Falschantwort zu erfinden.

- Die erstellende Person gibt **eigene Quizfrage, richtige Antwort, erfundene Antwort und optional ihren Namen** ein
- Die App verteilt beide Antworten zufällig auf **A und B** und codiert die Runde in das URL-Fragment
- Der Link lässt sich kopieren oder über das System-Teilenmenü verschicken
- Mitspieler wählen die echte Antwort; danach werden **richtige und erfundene Antwort aufgelöst**
- Das Ergebnis kann kopiert und an die erstellende Person zurückgeschickt werden
- Keine Konten, Datenbank, Antwort-Speicherung oder externen Abhängigkeiten
- Die Antworten sind im Link **codiert, nicht verschlüsselt**; der Link ist daher nur für die eigene Spielrunde gedacht

Über den Link **„Perfectly Wrong“** auf der Startseite erreichbar. Die Link-Logik liegt in [`perfectly-wrong-core.js`](perfectly-wrong-core.js), die Oberfläche in [`perfectly-wrong.html`](perfectly-wrong.html) und [`perfectly-wrong.js`](perfectly-wrong.js).

## Technik

- Reines HTML/CSS/JavaScript, responsiv für Handy und Desktop
- `index.html`: Das tägliche Zimmer
- `wordle.html`: Wortsieb mit 7 Buchstaben
- `mordogramm.html`: Mordogramm-Prototyp mit drei Fällen
- `mordogramm-core.js`: Rätseldaten und testbare Spiellogik für Mordogramm
- `mordogramm.js`: Bedienoberfläche und lokaler Spielstand für Mordogramm
- `perfectly-wrong.html`: Generator und Abstimmungsseite für Perfectly Wrong
- `perfectly-wrong-core.js`: Validierung, Antwortenmischung und Link-Codierung
- `perfectly-wrong.js`: Link-Versand, Abstimmung und Ergebnisauflösung
- `wordlist.js`: erzeugte Lösungs- und Ratewörter
- `scripts/`: Wortlisten-Generator, kuratierte Lösungen und lokale Sperrliste
- `tests/mordogramm.test.js`: Tests für Rätseldaten, Wortcodes, Nonogramme und lokale Referenzen
- `tests/perfectly-wrong.test.js`: Tests für Validierung, Link-Codierung und Rundenverlauf
- Illustrationen als Inline-SVG mit CSS-Animationen, ohne Bilddateien oder Zusatzbibliotheken
- Das Spiel selbst benötigt keine Packages, keinen Build und keine Laufzeit-Abhängigkeiten
- Tägliche Wörter werden deterministisch aus dem UTC-Datum abgeleitet
- Zum Neugenerieren der Wortliste wird Python 3 ohne zusätzliche Packages verwendet
- Bestehende Dateinamen, URLs und Storage-Schlüssel bleiben vorerst aus Kompatibilitätsgründen unverändert

## Lokal starten

Einfach `index.html`, `wordle.html`, `mordogramm.html` oder `perfectly-wrong.html` im Browser öffnen, oder:

```bash
python3 -m http.server 8000
# Das tägliche Zimmer: http://localhost:8000/
# Wortsieb:            http://localhost:8000/wordle.html
# Mordogramm:          http://localhost:8000/mordogramm.html
# Perfectly Wrong:     http://localhost:8000/perfectly-wrong.html
```

## Tests

Für die Tests wird Node.js ohne zusätzliche Packages verwendet:

```bash
node --test tests/*.test.js
```

## Online

Läuft via GitHub Pages unter `https://<user>.github.io/taegliches-raetsel/`
(Settings → Pages → Deploy from a branch → `main` / `/ (root)`).

Wortsieb ist dann unter `https://<user>.github.io/taegliches-raetsel/wordle.html` erreichbar, Mordogramm unter `https://<user>.github.io/taegliches-raetsel/mordogramm.html` und Perfectly Wrong unter `https://<user>.github.io/taegliches-raetsel/perfectly-wrong.html`.
