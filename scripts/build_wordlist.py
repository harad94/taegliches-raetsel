#!/usr/bin/env python3
import argparse
import json
import re
import unicodedata
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ENZ_COMMIT = "1071d87d9535b57b80ec076c699f2578a28ee9dc"
SPIELWOERTER_COMMIT = "b075fbdf1ff78e7dd343332684ac1652c574455f"
ENZ_WORDS_URL = f"https://raw.githubusercontent.com/enz/german-wordlist/{ENZ_COMMIT}/words"
ENZ_BLACKLIST_URL = f"https://raw.githubusercontent.com/enz/german-wordlist/{ENZ_COMMIT}/blacklist"
REJECTED_URL = f"https://raw.githubusercontent.com/marekventur/spielwoerter/{SPIELWOERTER_COMMIT}/wordlist_rejected.jsonl"
WORD_PATTERN = re.compile(r"[a-zäöüß]{7}")


def normalize(word):
    return unicodedata.normalize("NFC", word.strip().lower())


def read_source(local_path, url):
    if local_path:
        return Path(local_path).read_text(encoding="utf-8")
    request = urllib.request.Request(url, headers={"User-Agent": "taegliches-raetsel-wordlist-builder"})
    with urllib.request.urlopen(request, timeout=120) as response:
        return response.read().decode("utf-8")


def read_plain_words(text):
    return {normalize(line) for line in text.splitlines() if line.strip()}


def read_rejected_words(text):
    words = set()
    for line in text.splitlines():
        if line.strip():
            words.add(normalize(json.loads(line)["word"]))
    return words


def read_answers(path):
    answers = [normalize(line) for line in path.read_text(encoding="utf-8").splitlines() if line.strip()]
    if len(answers) != len(set(answers)):
        raise ValueError("Die Lösungsliste enthält Duplikate.")
    for answer in answers:
        if not WORD_PATTERN.fullmatch(answer):
            raise ValueError(f"Ungültiges Lösungswort: {answer}")
    return answers


def format_array(name, words):
    lines = [f"const {name}=["]
    for index in range(0, len(words), 8):
        chunk = ",".join(json.dumps(word, ensure_ascii=False) for word in words[index:index + 8])
        lines.append(f"  {chunk},")
    lines.append("];")
    return "\n".join(lines)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--words", help="Lokale ENZ-Wortliste statt Download")
    parser.add_argument("--enz-blacklist", help="Lokale ENZ-Sperrliste statt Download")
    parser.add_argument("--rejected", help="Lokale spielwoerter-Rejected-Datei statt Download")
    parser.add_argument("--output", type=Path, default=ROOT / "wordlist.js")
    args = parser.parse_args()

    answers = read_answers(ROOT / "scripts" / "answers.txt")
    local_blocklist = read_plain_words((ROOT / "scripts" / "blocklist.txt").read_text(encoding="utf-8"))
    candidates = read_plain_words(read_source(args.words, ENZ_WORDS_URL))
    blocked = read_plain_words(read_source(args.enz_blacklist, ENZ_BLACKLIST_URL))
    blocked.update(read_rejected_words(read_source(args.rejected, REJECTED_URL)))
    blocked.update(local_blocklist)

    answer_set = set(answers)
    extras = sorted(
        word for word in candidates
        if WORD_PATTERN.fullmatch(word) and word not in blocked and word not in answer_set
    )
    output = format_array("ANSWERS", answers) + "\n" + format_array("EXTRA_GUESSES", extras) + "\n"
    args.output.write_text(output, encoding="utf-8")
    sharp_s_count = sum("ß" in word for word in answers + extras)
    print(f"{len(answers)} Lösungen, {len(extras)} zusätzliche Ratewörter, {sharp_s_count} Wörter mit ß")


if __name__ == "__main__":
    main()
