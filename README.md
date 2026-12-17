# Silben-Salat 🍜

**Das tägliche Worträtsel – kein Wordle-Klon, sondern ein eigenes Spiel.**

## Spielprinzip

Jeden Tag gibt es ein neues deutsches Wort. Das Wort wird in **Silben zerlegt und durcheinandergewürfelt**. Dazu erhältst du einen **Rätsel-Hinweis**.

Deine Aufgabe: **Klicke die Silben in der richtigen Reihenfolge**, um das gesuchte Wort zu rekonstruieren.

### Regeln

- Du hast **3 Versuche** pro Tag
- Nach jedem Fehlversuch wird eine weitere Silbe als **Hilfe aufgedeckt** (zuerst die erste, dann die ersten zwei, …)
- Schaffst du es nicht in 3 Versuchen, wird die Lösung gezeigt
- Dein **Streak** zählt, wie viele Tage in Folge du gewonnen hast

### Beispiel

> *Hinweis: „Ich drehe mich der Sonne zu und trage goldgelbe Blüten.“*
>
> Durcheinandergewürfelte Silben: `me` · `Son` · `blu` · `nen`
>
> Lösung: **Son-nen-blu-me** → **Sonnenblume** 🌻

## Technik

- Eine einzige `index.html` – kein Build, keine Dependencies
- Reines HTML/CSS/JavaScript
- Spielstand & Statistik werden im `localStorage` gespeichert
- Das Tageswort wird deterministisch aus dem Datum abgeleitet
- Responsives Design für Handy & Desktop

## Lokal starten

Einfach die `index.html` im Browser öffnen – fertig.

Oder mit einem lokalen Server:

```bash
python3 -m http.server 8000
# → http://localhost:8000
```

## Auf GitHub Pages hosten

1. Repo **Settings → Pages**
2. Source: **Deploy from a branch**
3. Branch: **main**, Ordner: **/ (root)**
4. Speichern – die App ist unter `https://<user>.github.io/taegliches-raetsel/` erreichbar
