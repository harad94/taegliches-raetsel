# EXIT – Das tägliche Zimmer 🚪

**Worträtsel trifft Escape-Room: jeden Tag ein neues Zimmer, das du nur mit Worträtseln verlassen kannst.**

## Spielprinzip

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

## Technik

- Eine einzige `index.html` – kein Build, keine Dependencies
- Reines HTML/CSS/JavaScript, responsiv für Handy & Desktop
- Tagesraum wird deterministisch aus dem Datum abgeleitet

## Lokal starten

Einfach `index.html` im Browser öffnen, oder:

```bash
python3 -m http.server 8000
# → http://localhost:8000
```

## Online

Läuft via GitHub Pages unter `https://<user>.github.io/taegliches-raetsel/`
(Settings → Pages → Deploy from a branch → `main` / `/ (root)`).
