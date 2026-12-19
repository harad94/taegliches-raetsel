# Wortliste des deutschen Wordle

Das Spiel verwendet **35.986 Wörter**: 120 kuratierte Lösungswörter und 35.866 zusätzliche Ratewörter. 620 Wörter enthalten ein ß. Die Lösungswörter stehen in `scripts/answers.txt`; ihre Reihenfolge ist Teil des täglichen Spielmodus und darf nicht verändert werden, ohne die Zuordnung der bisherigen Tage zu ändern.

## Quellen

| Quelle | Verwendung | Lizenz |
|---|---|---|
| [ENZ German Wordlist](https://github.com/enz/german-wordlist), Commit [`1071d87`](https://github.com/enz/german-wordlist/tree/1071d87d9535b57b80ec076c699f2578a28ee9dc) | Dateien `words` als Kandidatenquelle und `blacklist` als Sperrliste | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| [spielwoerter](https://github.com/marekventur/spielwoerter), Commit [`b075fbd`](https://github.com/marekventur/spielwoerter/tree/b075fbdf1ff78e7dd343332684ac1652c574455f) | Ausschließlich `wordlist_rejected.jsonl` als zusätzliche Sperrliste | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |

Die ENZ-Liste orientiert sich nach Angaben ihres Projekts unter anderem am Duden. Das bedeutet **nicht**, dass dieses Spiel alle Duden-Wörter enthält oder dass jeder Eintrag im Duden steht. Eine vollständige, verbindlich geprüfte Duden-Liste ist unter einer freien Lizenz nicht verfügbar.

## Filter und Zusammenstellung

Der Generator führt diese Schritte aus:

1. Unicode-NFC-Normalisierung, Kleinschreibung und Deduplizierung.
2. Auswahl von Wörtern mit genau sieben Zeichen aus `a–z`, `ä`, `ö`, `ü` und `ß`.
3. Ausschluss der Einträge aus beiden externen Sperrlisten und aus `scripts/blocklist.txt`.
4. Alphabetische Sortierung der zusätzlichen Ratewörter in `wordlist.js`.

Die 120 Lösungen werden separat aus `scripts/answers.txt` übernommen und nicht neu sortiert. Die Filterung ist bewusst eher auf einen großen Wortschatz als auf strikte redaktionelle Säuberung ausgelegt. Dadurch können weiterhin seltene, derbe, flektierte oder sonstig problematische Einträge enthalten sein; auch Eigennamen sind nicht in jedem Fall zuverlässig ausgeschlossen.

Bei der Anzeige wird `ß` als großes `ẞ` dargestellt, damit es wie jeder andere Buchstabe genau ein Zeichen und ein Kachelfeld belegt.

## Neu erzeugen

Voraussetzung ist Python 3; weitere Packages sind nicht nötig. Dieser Befehl lädt die oben gepinnten Quelldateien herunter und schreibt `wordlist.js` neu:

```bash
python3 scripts/build_wordlist.py
```

Für eine reproduzierbare Offline-Erzeugung können die drei Quelldateien auch lokal übergeben werden:

```bash
python3 scripts/build_wordlist.py \
  --words /pfad/zu/words \
  --enz-blacklist /pfad/zu/blacklist \
  --rejected /pfad/zu/wordlist_rejected.jsonl
```

Nach Änderungen an `scripts/answers.txt` oder `scripts/blocklist.txt` muss der Generator erneut ausgeführt werden. Das erzeugte `wordlist.js` wird committed, damit die GitHub-Pages-Seite ohne Build auskommt. Zum Spielen werden weder Python noch Netzwerknachladungen der Wortliste benötigt.
