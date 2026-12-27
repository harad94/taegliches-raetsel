(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.MordogrammCore = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const CASES = [
    {
      id: "lesesaal",
      title: "Der Lesesaal",
      difficulty: "Leicht",
      size: 5,
      intro: "Ein seltenes Manuskript ist aus dem abgeschlossenen Lesekabinett verschwunden. Drei Wortcodes verschlüsseln den Weg zum entscheidenden Beweisstück.",
      entries: [
        { id: "hut", number: 1, direction: "down", row: 0, col: 0, answer: "HUT", clue: "Er lag unter dem Lesetisch.", unlocks: "rows", unlockLabel: "Zeilenhinweise" },
        { id: "uhr", number: 2, direction: "across", row: 1, col: 0, answer: "UHR", clue: "An der Wand zeigte sie die Tatzeit.", unlocks: "columns", unlockLabel: "Spaltenhinweise" },
        { id: "rat", number: 3, direction: "down", row: 1, col: 2, answer: "RAT", clue: "Sein leiser Hinweis öffnet die Täterakte.", unlocks: "accusation", unlockLabel: "Täterakte" }
      ],
      solution: [
        "00100",
        "01110",
        "00100",
        "00100",
        "01111"
      ],
      evidence: {
        name: "Der Kabinettsschlüssel",
        text: "Das Pixelbild zeigt einen Schlüssel. Damit ließ sich das Lesekabinett öffnen, in dem das Manuskript lag."
      },
      accusation: {
        clue: "Der entschlüsselte Rat lautet: Prüfe, wer das Kabinett öffnen konnte. Nur eine Person besaß den Generalschlüssel und hatte zur Tatzeit Zugang.",
        suspects: [
          { id: "mara", name: "Mara, Bibliothekarin", detail: "Sie besaß den Generalschlüssel und war im Lesesaal." },
          { id: "fin", name: "Fin, Kurier", detail: "Er hatte nur Zugang zum Eingangsbereich." },
          { id: "ada", name: "Ada, Gärtnerin", detail: "Sie war laut Dienstplan im Gewächshaus." }
        ],
        answer: "mara"
      },
      solutionText: "Mara konnte das Kabinett öffnen. Der Schlüssel und ihre Zugangsdaten führen zu ihr."
    },
    {
      id: "wintergarten",
      title: "Der Wintergarten",
      difficulty: "Mittel",
      size: 6,
      intro: "Im Wintergarten wurde ein wertvolles Manuskript gestohlen. Zwischen Blumen und Beeten fehlt jede Spur – bis die Wortcodes einen Abdruck sichtbar machen.",
      entries: [
        { id: "blume", number: 1, direction: "across", row: 0, col: 0, answer: "BLUME", clue: "Sie blüht im Beet und ziert das Motiv.", unlocks: "rows", unlockLabel: "Zeilenhinweise" },
        { id: "baum", number: 1, direction: "down", row: 0, col: 0, answer: "BAUM", clue: "Er hat Stamm und Krone.", unlocks: "columns", unlockLabel: "Spaltenhinweise" },
        { id: "ebene", number: 2, direction: "down", row: 0, col: 4, answer: "EBENE", clue: "Flache Fläche; auch eine Denk-…", unlocks: "accusation", unlockLabel: "Täterakte" }
      ],
      solution: [
        "001100",
        "011110",
        "001100",
        "000110",
        "000110",
        "000110"
      ],
      evidence: {
        name: "Der Schuhabdruck",
        text: "Das Bild zeigt einen Schuhabdruck. Er befindet sich auf der ebenerdigen Terrasse direkt neben dem Wintergarten."
      },
      accusation: {
        clue: "Die Täterakte ergänzt das Bild: Der Abdruck liegt auf der Terrasse. Nur eine verdächtige Person hatte dort Zutritt und trug das passende Profil.",
        suspects: [
          { id: "nora", name: "Nora, Gärtnerin", detail: "Sie hatte Terrassenzutritt und trug das passende Profil." },
          { id: "paul", name: "Paul, Gärtner", detail: "Seine Stiefel hatten ein deutlich anderes Profil." },
          { id: "lena", name: "Lena, Besucherin", detail: "Sie blieb nachweislich im Eingangsbereich." }
        ],
        answer: "nora"
      },
      solutionText: "Noras Zugang und ihr Schuhprofil passen zum Abdruck auf der Terrasse."
    },
    {
      id: "kaminsalon",
      title: "Der Kaminsalon",
      difficulty: "Schwer",
      size: 7,
      intro: "Während eines Festes wurde ein Gast im Kaminsalon vergiftet. Die letzten Wortcodes entschlüsseln ein Fläschchen und den Raum, aus dem es stammt.",
      entries: [
        { id: "fenster", number: 1, direction: "across", row: 0, col: 0, answer: "FENSTER", clue: "Durch diese Öffnung fiel Mondlicht.", unlocks: "rows", unlockLabel: "Zeilenhinweise" },
        { id: "feuer", number: 1, direction: "down", row: 0, col: 0, answer: "FEUER", clue: "Es loderte im Kamin.", unlocks: "columns", unlockLabel: "Spaltenhinweise" },
        { id: "raum", number: 2, direction: "down", row: 0, col: 6, answer: "RAUM", clue: "Synonym für Zimmer oder Platz.", unlocks: "accusation", unlockLabel: "Täterakte" }
      ],
      solution: [
        "0011100",
        "0011100",
        "0001000",
        "0111110",
        "1111111",
        "1111111",
        "0111110"
      ],
      evidence: {
        name: "Das Fläschchen",
        text: "Das Pixelbild zeigt ein verschlossenes Fläschchen mit engem Hals. Es wurde im Nebenraum des Kaminsalons gefunden."
      },
      accusation: {
        clue: "Die Täterakte nennt den entscheidenden Raum: Das Fläschchen stammt aus dem Nebenraum. Nur eine verdächtige Person hatte dort Zugang und kannte seinen Inhalt.",
        suspects: [
          { id: "clara", name: "Clara, Gastgeberin", detail: "Sie hatte Zugang zum Nebenraum und kannte seinen Inhalt." },
          { id: "otto", name: "Otto, Butler", detail: "Sein Schlüssel passte nicht zum Nebenraum." },
          { id: "mia", name: "Mia, Musikerin", detail: "Sie war während der Tat nachweislich auf der Bühne." }
        ],
        answer: "clara"
      },
      solutionText: "Clara hatte als Einzige Zugang zum Nebenraum und kannte das Fläschchen."
    }
  ];

  function normalizeAnswer(value) {
    return String(value ?? "").trim().toUpperCase().replace(/\s+/g, "");
  }

  function letterValue(letter) {
    const values = { Ä: 27, Ö: 28, Ü: 29, ẞ: 30, ß: 30 };
    const normalized = String(letter).toUpperCase();
    if (values[normalized]) return values[normalized];
    const code = normalized.charCodeAt(0);
    return code >= 65 && code <= 90 ? code - 64 : 0;
  }

  function wordCode(value) {
    return Array.from(normalizeAnswer(value)).reduce((sum, letter) => sum + letterValue(letter), 0);
  }

  function entryCells(entry) {
    return Array.from(normalizeAnswer(entry.answer)).map((letter, index) => ({
      row: entry.row + (entry.direction === "down" ? index : 0),
      col: entry.col + (entry.direction === "across" ? index : 0),
      letter,
      index
    }));
  }

  function buildCrosswordModel(puzzle) {
    const placements = puzzle.entries.map(entry => ({ entry, cells: entryCells(entry) }));
    const rows = Math.max(...placements.flatMap(item => item.cells.map(cell => cell.row))) + 1;
    const cols = Math.max(...placements.flatMap(item => item.cells.map(cell => cell.col))) + 1;
    const cells = Array.from({ length: rows }, () => Array.from({ length: cols }, () => null));
    placements.forEach(({ entry, cells: placedCells }) => {
      placedCells.forEach(cell => {
        const target = cells[cell.row][cell.col];
        if (target && target.letter !== cell.letter) {
          throw new Error(`Konflikt im Kreuzworträtsel ${puzzle.id} an ${cell.row}/${cell.col}`);
        }
        if (!target) {
          cells[cell.row][cell.col] = { letter: cell.letter, entries: [], starts: [] };
        }
        const current = cells[cell.row][cell.col];
        current.entries.push(entry.id);
        if (cell.index === 0) current.starts.push({ id: entry.id, number: entry.number, direction: entry.direction });
      });
    });
    return { rows, cols, cells };
  }

  function solutionCellValues(puzzle) {
    const model = buildCrosswordModel(puzzle);
    const values = {};
    model.cells.forEach((row, rowIndex) => {
      row.forEach((cell, colIndex) => {
        if (cell) values[`${rowIndex}-${colIndex}`] = cell.letter;
      });
    });
    return values;
  }

  function checkCrossword(puzzle, cellValues) {
    const model = buildCrosswordModel(puzzle);
    const results = puzzle.entries.map(entry => {
      const value = entryCells(entry).map(cell => String(cellValues[`${cell.row}-${cell.col}`] ?? "")).join("");
      const correct = normalizeAnswer(value) === normalizeAnswer(entry.answer);
      return {
        id: entry.id,
        value,
        correct,
        code: correct ? wordCode(entry.answer) : null,
        unlocks: entry.unlocks,
        unlockLabel: entry.unlockLabel
      };
    });
    return { results, solved: results.every(result => result.correct), model };
  }

  function computeLineClues(line) {
    const clues = [];
    let run = 0;
    Array.from(line).forEach(value => {
      if (Number(value) === 1) {
        run += 1;
      } else if (run) {
        clues.push(run);
        run = 0;
      }
    });
    if (run) clues.push(run);
    return clues.length ? clues : [0];
  }

  function solutionMatrix(puzzle) {
    return puzzle.solution.map(row => Array.from(row).map(Number));
  }

  function buildNonogramModel(puzzle) {
    const matrix = solutionMatrix(puzzle);
    const size = puzzle.size;
    return {
      size,
      matrix,
      rowClues: matrix.map(computeLineClues),
      colClues: Array.from({ length: size }, (_, col) => computeLineClues(matrix.map(row => row[col])))
    };
  }

  function checkNonogram(puzzle, marks) {
    const matrix = solutionMatrix(puzzle);
    let wrongFilled = 0;
    let missing = 0;
    matrix.forEach((row, rowIndex) => {
      row.forEach((cell, colIndex) => {
        const mark = marks[rowIndex * puzzle.size + colIndex];
        if (cell === 1 && mark !== 1) missing += 1;
        if (cell === 0 && mark === 1) wrongFilled += 1;
      });
    });
    return { solved: wrongFilled === 0 && missing === 0, wrongFilled, missing };
  }

  function linePossibilities(length, hint) {
    if (hint.length === 1 && hint[0] === 0) return [Array(length).fill(0)];
    const result = [];
    function visit(index, line) {
      if (index === hint.length) {
        result.push(line.concat(Array(length - line.length).fill(0)));
        return;
      }
      const run = hint[index];
      const remaining = hint.slice(index + 1).reduce((sum, value) => sum + value, 0) + hint.length - index - 1;
      const maxStart = length - run - remaining;
      for (let start = line.length; start <= maxStart; start += 1) {
        const next = line.concat(Array(start - line.length).fill(0), Array(run).fill(1));
        if (index < hint.length - 1) next.push(0);
        visit(index + 1, next);
      }
    }
    visit(0, []);
    return result;
  }

  function countNonogramSolutions(puzzle, limit = 2) {
    const model = buildNonogramModel(puzzle);
    const size = model.size;
    const rowOptions = model.rowClues.map(hint => linePossibilities(size, hint));
    const colOptions = model.colClues.map(hint => linePossibilities(size, hint));
    const colPrefixes = colOptions.map(options => {
      const prefixes = new Set();
      options.forEach(option => {
        for (let length = 0; length <= size; length += 1) prefixes.add(option.slice(0, length).join(""));
      });
      return prefixes;
    });
    const columns = Array.from({ length: size }, () => []);
    let count = 0;
    function search(row) {
      if (count >= limit) return;
      if (row === size) {
        count += 1;
        return;
      }
      rowOptions[row].forEach(option => {
        if (count >= limit) return;
        option.forEach((value, col) => columns[col].push(value));
        const valid = columns.every((column, col) => colPrefixes[col].has(column.join("")));
        if (valid) search(row + 1);
        option.forEach((value, col) => columns[col].pop());
      });
    }
    search(0);
    return count;
  }

  function validateAccusation(puzzle, suspectId) {
    return suspectId === puzzle.accusation.answer;
  }

  function freshCaseState(puzzle) {
    return {
      stage: "crossword",
      cells: {},
      marks: Array(puzzle.size * puzzle.size).fill(0),
      checked: false,
      crosswordSolved: false,
      nonogramChecked: false,
      nonogramSolved: false,
      accused: null,
      solved: false
    };
  }

  function getCaseById(id) {
    return CASES.find(puzzle => puzzle.id === id);
  }

  return {
    CASES,
    normalizeAnswer,
    letterValue,
    wordCode,
    entryCells,
    buildCrosswordModel,
    solutionCellValues,
    checkCrossword,
    computeLineClues,
    buildNonogramModel,
    checkNonogram,
    linePossibilities,
    countNonogramSolutions,
    validateAccusation,
    freshCaseState,
    getCaseById
  };
});
