const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const core = require("../mordogramm-core.js");

const root = path.join(__dirname, "..");

test("drei Fälle mit steigender Größe und jeweils drei Freischaltungen", () => {
  assert.equal(core.CASES.length, 3);
  assert.deepEqual(core.CASES.map(puzzle => puzzle.size), [5, 6, 7]);
  core.CASES.forEach(puzzle => {
    assert.equal(puzzle.entries.length, 3);
    assert.deepEqual(new Set(puzzle.entries.map(entry => entry.unlocks)), new Set(["rows", "columns", "accusation"]));
    assert.equal(puzzle.solution.length, puzzle.size);
    puzzle.solution.forEach(row => assert.equal(row.length, puzzle.size));
  });
});

test("Kreuzworträtsel sind an allen Kreuzungen konsistent und mit den Lösungen lösbar", () => {
  core.CASES.forEach(puzzle => {
    const model = core.buildCrosswordModel(puzzle);
    puzzle.entries.forEach(entry => {
      core.entryCells(entry).forEach(cell => {
        assert.equal(model.cells[cell.row][cell.col].letter, cell.letter, `${puzzle.id}/${entry.id}`);
      });
    });
    const result = core.checkCrossword(puzzle, core.solutionCellValues(puzzle));
    assert.equal(result.solved, true, puzzle.id);
    result.results.forEach((entryResult, index) => {
      assert.equal(entryResult.correct, true);
      assert.equal(entryResult.code, core.wordCode(puzzle.entries[index].answer));
    });
  });
});

test("leere und veränderte Kreuzworträtsel werden nicht als gelöst akzeptiert", () => {
  core.CASES.forEach(puzzle => {
    assert.equal(core.checkCrossword(puzzle, {}).solved, false);
    const values = core.solutionCellValues(puzzle);
    const firstKey = Object.keys(values)[0];
    values[firstKey] = values[firstKey] === "A" ? "B" : "A";
    assert.equal(core.checkCrossword(puzzle, values).solved, false);
  });
});

test("Wortcodes verwenden die dokumentierten Buchstabenwerte", () => {
  assert.equal(core.wordCode("UHR"), 47);
  assert.equal(core.wordCode("HUT"), 49);
  assert.equal(core.wordCode("BLUME"), 53);
  assert.equal(core.wordCode("FENSTER"), 87);
  assert.equal(core.wordCode(" u h r "), 47);
  assert.equal(core.letterValue("Ä"), 27);
  assert.equal(core.letterValue("Ö"), 28);
  assert.equal(core.letterValue("Ü"), 29);
  assert.equal(core.letterValue("?"), 0);
});

test("Nonogramm-Hinweise werden aus dem Beweisbild abgeleitet", () => {
  assert.deepEqual(core.computeLineClues([0, 0, 0]), [0]);
  assert.deepEqual(core.computeLineClues([1, 1, 0, 1]), [2, 1]);
  const model = core.buildNonogramModel(core.CASES[0]);
  assert.deepEqual(model.rowClues, [[1], [3], [1], [1], [4]]);
  assert.deepEqual(model.colClues, [[0], [1, 1], [5], [1, 1], [1]]);
});

test("Nonogramm-Prüfung akzeptiert die Lösung und zählt fehlende sowie falsche Felder", () => {
  core.CASES.forEach(puzzle => {
    const model = core.buildNonogramModel(puzzle);
    const marks = model.matrix.flat().map(value => value ? 1 : 2);
    assert.deepEqual(core.checkNonogram(puzzle, marks), { solved: true, wrongFilled: 0, missing: 0 });

    const missing = [...marks];
    const missingIndex = model.matrix.flat().findIndex(value => value === 1);
    missing[missingIndex] = 0;
    assert.deepEqual(core.checkNonogram(puzzle, missing), { solved: false, wrongFilled: 0, missing: 1 });

    const wrong = [...marks];
    const wrongIndex = model.matrix.flat().findIndex(value => value === 0);
    wrong[wrongIndex] = 1;
    assert.deepEqual(core.checkNonogram(puzzle, wrong), { solved: false, wrongFilled: 1, missing: 0 });
  });
});

test("jedes Nonogramm hat genau eine Lösung", () => {
  core.CASES.forEach(puzzle => {
    assert.equal(core.countNonogramSolutions(puzzle, 2), 1, puzzle.id);
  });
});

test("nur die vorgesehene Anklage löst einen Fall", () => {
  core.CASES.forEach(puzzle => {
    assert.equal(core.validateAccusation(puzzle, puzzle.accusation.answer), true);
    puzzle.accusation.suspects.filter(suspect => suspect.id !== puzzle.accusation.answer).forEach(suspect => {
      assert.equal(core.validateAccusation(puzzle, suspect.id), false);
    });
  });
});

test("neue Fallzustände starten vollständig und mit leerem Nonogramm", () => {
  core.CASES.forEach(puzzle => {
    const state = core.freshCaseState(puzzle);
    assert.equal(state.stage, "crossword");
    assert.equal(state.solved, false);
    assert.equal(state.marks.length, puzzle.size * puzzle.size);
    assert.equal(state.marks.every(value => value === 0), true);
  });
});

test("HTML und JavaScript sind lokal lauffähig und referenzieren vorhandene Dateien", () => {
  const html = fs.readFileSync(path.join(root, "mordogramm.html"), "utf8");
  const uiSource = fs.readFileSync(path.join(root, "mordogramm.js"), "utf8");
  assert.doesNotThrow(() => new Function(uiSource));
  assert.equal(html.includes("https://"), false);
  assert.equal(html.includes("http://"), false);
  const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(match => match[1]);
  assert.deepEqual(scripts, ["mordogramm-core.js", "mordogramm.js"]);
  scripts.forEach(script => assert.equal(fs.existsSync(path.join(root, script)), true));
  const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
  assert.equal(index.includes('href="mordogramm.html"'), true);
});
