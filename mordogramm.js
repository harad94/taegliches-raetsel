(function () {
  "use strict";

  const core = window.MordogrammCore;
  const CASES = core.CASES;
  const STORAGE_KEY = "mordogramm-prototyp-v1";
  const STAGES = ["crossword", "nonogram", "accusation", "solved"];
  const game = document.getElementById("game");
  const messageElement = document.getElementById("message");
  let message = { text: "", type: "" };

  function freshState() {
    const cases = {};
    CASES.forEach(puzzle => {
      cases[puzzle.id] = core.freshCaseState(puzzle);
    });
    return { currentCaseId: CASES[0].id, unlockedIndex: 0, cases };
  }

  function loadState() {
    const fallback = freshState();
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (!saved || typeof saved !== "object") return fallback;
      if (core.getCaseById(saved.currentCaseId)) fallback.currentCaseId = saved.currentCaseId;
      if (Number.isInteger(saved.unlockedIndex)) {
        fallback.unlockedIndex = Math.max(0, Math.min(CASES.length - 1, saved.unlockedIndex));
      }
      CASES.forEach(puzzle => {
        const savedCase = saved.cases && saved.cases[puzzle.id];
        if (!savedCase || typeof savedCase !== "object") return;
        const clean = core.freshCaseState(puzzle);
        clean.cells = savedCase.cells && typeof savedCase.cells === "object" ? savedCase.cells : {};
        clean.marks = Array.isArray(savedCase.marks) && savedCase.marks.length === puzzle.size * puzzle.size
          ? savedCase.marks.map(value => [0, 1, 2].includes(value) ? value : 0)
          : clean.marks;
        clean.stage = STAGES.includes(savedCase.stage) ? savedCase.stage : "crossword";
        clean.checked = savedCase.checked === true;
        clean.crosswordSolved = savedCase.crosswordSolved === true;
        clean.nonogramChecked = savedCase.nonogramChecked === true;
        clean.nonogramSolved = savedCase.nonogramSolved === true;
        clean.accused = typeof savedCase.accused === "string" ? savedCase.accused : null;
        clean.solved = savedCase.solved === true;
        if (clean.solved) clean.stage = "solved";
        fallback.cases[puzzle.id] = clean;
      });
      return fallback;
    } catch {
      return fallback;
    }
  }

  let state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
    }
  }

  function currentPuzzle() {
    return core.getCaseById(state.currentCaseId);
  }

  function currentCaseState() {
    return state.cases[currentPuzzle().id];
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, character => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      "\"": "&quot;",
      "'": "&#39;"
    })[character]);
  }

  function setMessage(text, type) {
    message = { text, type };
  }

  function clearMessage() {
    message = { text: "", type: "" };
  }

  function renderMessage() {
    messageElement.textContent = message.text;
    messageElement.className = "message" + (message.text ? ` show ${message.type}` : "");
  }

  function renderTabs() {
    const tabs = document.getElementById("caseTabs");
    tabs.innerHTML = "";
    CASES.forEach((puzzle, index) => {
      const button = document.createElement("button");
      const caseState = state.cases[puzzle.id];
      button.type = "button";
      button.className = "case-tab" + (puzzle.id === state.currentCaseId ? " active" : "") + (caseState.solved ? " solved" : "");
      button.disabled = index > state.unlockedIndex;
      button.setAttribute("aria-current", puzzle.id === state.currentCaseId ? "step" : "false");
      button.innerHTML = `<strong>${index + 1}. ${escapeHtml(puzzle.title)}</strong><span>${index > state.unlockedIndex ? "🔒 gesperrt" : escapeHtml(puzzle.difficulty) + " · " + puzzle.size + " × " + puzzle.size}</span>`;
      button.addEventListener("click", () => {
        state.currentCaseId = puzzle.id;
        clearMessage();
        render();
      });
      tabs.appendChild(button);
    });
  }

  function renderCaseHeader() {
    const puzzle = currentPuzzle();
    const caseState = currentCaseState();
    const puzzleIndex = CASES.findIndex(item => item.id === puzzle.id);
    document.getElementById("caseNumber").textContent = `Fall ${puzzleIndex + 1} von ${CASES.length}`;
    document.getElementById("caseDifficulty").textContent = `${puzzle.difficulty} · Nonogramm ${puzzle.size} × ${puzzle.size}`;
    document.getElementById("caseTitle").textContent = puzzle.title;
    document.getElementById("caseIntro").textContent = puzzle.intro;
    const stageIndex = caseState.solved ? 3 : STAGES.indexOf(caseState.stage);
    const labels = ["1 · Wortcodes", "2 · Beweisbild", "3 · Täterakte"];
    const steps = document.getElementById("steps");
    steps.innerHTML = "";
    labels.forEach((label, index) => {
      const item = document.createElement("li");
      item.className = "step" + (caseState.solved || index < stageIndex ? " done" : index === stageIndex ? " active" : "");
      item.textContent = (caseState.solved || index < stageIndex ? "✓ " : "") + label;
      steps.appendChild(item);
    });
  }

  function codePanelHtml(puzzle, caseState) {
    const checked = caseState.checked || caseState.crosswordSolved || caseState.stage !== "crossword";
    const result = core.checkCrossword(puzzle, caseState.cells);
    const chips = puzzle.entries.map((entry, index) => {
      const entryResult = result.results[index];
      const unlocked = checked && entryResult.correct;
      return `<div class="code-chip${unlocked ? " unlocked" : ""}">${escapeHtml(entry.unlockLabel)}: <strong>${unlocked ? entryResult.code : "?"}</strong></div>`;
    }).join("");
    return `<div class="code-panel"><h4>Wortcodes & Freischaltungen</h4><div class="code-list">${chips}</div></div>`;
  }

  function evidenceHtml(puzzle) {
    const model = core.buildNonogramModel(puzzle);
    const pixels = model.matrix.flat().map(value => `<span class="evidence-pixel${value ? " filled" : ""}"></span>`).join("");
    return `<section class="evidence-reveal"><h4>Beweisstück: ${escapeHtml(puzzle.evidence.name)}</h4><div class="evidence-grid" style="--size:${puzzle.size}" aria-label="Pixelbild: ${escapeHtml(puzzle.evidence.name)}">${pixels}</div><p>${escapeHtml(puzzle.evidence.text)}</p></section>`;
  }

  function resetCaseButton() {
    return '<button class="btn btn-quiet" id="resetCase" type="button">Fall zurücksetzen</button>';
  }

  function bindResetCase() {
    document.getElementById("resetCase").addEventListener("click", () => {
      const puzzle = currentPuzzle();
      if (!window.confirm(`Den Fortschritt für „${puzzle.title}“ löschen?`)) return;
      state.cases[puzzle.id] = core.freshCaseState(puzzle);
      clearMessage();
      render();
    });
  }

  function renderCrossword() {
    const puzzle = currentPuzzle();
    const caseState = currentCaseState();
    const model = core.buildCrosswordModel(puzzle);
    const checked = caseState.checked || caseState.crosswordSolved;
    const result = checked ? core.checkCrossword(puzzle, caseState.cells) : null;
    game.innerHTML = `<h3>1. Das Kreuzworträtsel entschlüsseln</h3><p class="game-description">Jedes richtige Wort ergibt durch seine Buchstabensumme einen Code. Tippe ein Feld an oder wähle einen Hinweis, um direkt dorthin zu springen.</p><div class="crossword-layout"><div class="crossword-grid" id="crosswordGrid" style="--cols:${model.cols}" role="group" aria-label="Kreuzworträtsel"></div><div class="clue-groups" id="clueGroups"></div></div>${codePanelHtml(puzzle, caseState)}<div class="actions"><button class="btn btn-primary" id="checkCrossword" type="button"${caseState.crosswordSolved ? " disabled" : ""}>Wortcodes prüfen</button>${caseState.crosswordSolved ? '<button class="btn btn-primary" id="toNonogram" type="button">Nonogramm entschlüsseln →</button>' : ""}${resetCaseButton()}</div>`;

    const grid = document.getElementById("crosswordGrid");
    model.cells.forEach((row, rowIndex) => {
      row.forEach((cell, colIndex) => {
        const key = `${rowIndex}-${colIndex}`;
        const wrapper = document.createElement("div");
        wrapper.className = "crossword-cell" + (cell ? "" : " black");
        if (!cell) {
          wrapper.setAttribute("aria-hidden", "true");
          grid.appendChild(wrapper);
          return;
        }
        if (cell.starts.length) {
          const number = document.createElement("span");
          number.className = "cell-number";
          number.textContent = Math.min(...cell.starts.map(start => start.number));
          wrapper.appendChild(number);
        }
        const input = document.createElement("input");
        input.type = "text";
        input.inputMode = "text";
        input.autocomplete = "off";
        input.maxLength = 1;
        input.value = caseState.cells[key] || "";
        input.dataset.cell = key;
        input.readOnly = caseState.crosswordSolved;
        input.setAttribute("aria-label", `Zeile ${rowIndex + 1}, Spalte ${colIndex + 1}`);
        if (result) {
          const cellResults = cell.entries.map(id => result.results.find(entry => entry.id === id));
          input.classList.add(cellResults.every(entry => entry.correct) ? "correct" : "wrong");
        }
        input.addEventListener("input", () => {
          const letters = input.value.toUpperCase().replace(/[^A-ZÄÖÜẞ]/g, "");
          const letter = Array.from(letters).pop() || "";
          input.value = letter;
          if (letter) caseState.cells[key] = letter;
          else delete caseState.cells[key];
          caseState.checked = false;
          caseState.crosswordSolved = false;
          clearMessage();
          render();
          const updatedInput = document.querySelector(`[data-cell="${key}"]`);
          if (updatedInput) updatedInput.focus();
        });
        input.addEventListener("keydown", event => {
          if (event.key === "Enter") {
            event.preventDefault();
            if (!caseState.crosswordSolved) document.getElementById("checkCrossword").click();
            return;
          }
          const directions = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
          if (!directions[event.key]) return;
          event.preventDefault();
          const [rowStep, colStep] = directions[event.key];
          let nextRow = rowIndex + rowStep;
          let nextCol = colIndex + colStep;
          while (model.cells[nextRow] && model.cells[nextRow][nextCol] !== undefined) {
            if (model.cells[nextRow][nextCol]) {
              const nextInput = grid.querySelector(`[data-cell="${nextRow}-${nextCol}"]`);
              if (nextInput) nextInput.focus();
              return;
            }
            nextRow += rowStep;
            nextCol += colStep;
          }
        });
        wrapper.appendChild(input);
        grid.appendChild(wrapper);
      });
    });

    const groups = document.getElementById("clueGroups");
    [{ id: "across", label: "Waagerecht" }, { id: "down", label: "Senkrecht" }].forEach(direction => {
      const section = document.createElement("section");
      section.className = "clue-group";
      section.innerHTML = `<h4>${direction.label}</h4><div class="clue-list"></div>`;
      const list = section.querySelector(".clue-list");
      puzzle.entries.filter(entry => entry.direction === direction.id).forEach(entry => {
        const entryResult = result ? result.results.find(item => item.id === entry.id) : null;
        const button = document.createElement("button");
        button.type = "button";
        button.className = "clue" + (entryResult ? entryResult.correct ? " correct" : " wrong" : "");
        button.innerHTML = `<span class="clue-number">${entry.number}</span><span>${escapeHtml(entry.clue)} <small>(${entry.answer.length} Buchstaben)</small></span><span class="clue-code">${entryResult ? entryResult.correct ? "Code " + entryResult.code : "noch offen" : entry.unlockLabel}</span>`;
        button.addEventListener("click", () => {
          const first = core.entryCells(entry)[0];
          const input = grid.querySelector(`[data-cell="${first.row}-${first.col}"]`);
          if (input) {
            input.focus();
            input.select();
          }
        });
        list.appendChild(button);
      });
      groups.appendChild(section);
    });

    document.getElementById("checkCrossword").addEventListener("click", () => {
      const check = core.checkCrossword(puzzle, caseState.cells);
      caseState.checked = true;
      caseState.crosswordSolved = check.solved;
      if (check.solved) {
        setMessage("Alle Wortcodes stimmen. Zeilen, Spalten und Täterakte sind jetzt entschlüsselt.", "success");
      } else {
        const solvedCount = check.results.filter(entry => entry.correct).length;
        setMessage(`${solvedCount} von ${check.results.length} Wortcodes stimmen. Grün markierte Wörter kannst du stehen lassen.`, "error");
      }
      render();
    });
    if (caseState.crosswordSolved) {
      document.getElementById("toNonogram").addEventListener("click", () => {
        caseState.stage = "nonogram";
        clearMessage();
        render();
      });
    }
    bindResetCase();
  }

  function renderNonogram() {
    const puzzle = currentPuzzle();
    const caseState = currentCaseState();
    const model = core.buildNonogramModel(puzzle);
    game.innerHTML = `<h3>2. Das Beweisbild aufdecken</h3><p class="game-description">Die Wortcodes haben die Hinweise freigeschaltet. Fülle genau die Felder, die zum Beweisbild gehören. × ist nur eine Merkhilfe für sichere Leerfelder.</p>${codePanelHtml(puzzle, caseState)}<div class="nonogram-scroll"><div class="nonogram-grid" id="nonogramGrid" style="--size:${puzzle.size}" role="group" aria-label="Nonogramm ${puzzle.size} mal ${puzzle.size}"></div></div><div class="legend"><span><i class="fill"></i> gefüllt</span><span><i></i> leer</span><span>× sichere Leerfeld-Markierung</span></div>${caseState.nonogramSolved ? evidenceHtml(puzzle) : ""}<div class="actions"><button class="btn btn-primary" id="checkNonogram" type="button"${caseState.nonogramSolved ? " disabled" : ""}>Beweisbild prüfen</button>${caseState.nonogramSolved ? '<button class="btn btn-primary" id="toAccusation" type="button">Täterakte öffnen →</button>' : ""}${resetCaseButton()}</div>`;

    const grid = document.getElementById("nonogramGrid");
    const corner = document.createElement("div");
    corner.className = "nonogram-corner";
    corner.textContent = "Hinweise";
    corner.style.gridColumn = "1";
    corner.style.gridRow = "1";
    grid.appendChild(corner);
    model.colClues.forEach((clues, colIndex) => {
      const element = document.createElement("div");
      element.className = "col-clue";
      element.style.gridColumn = String(colIndex + 2);
      element.style.gridRow = "1";
      element.setAttribute("aria-label", `Spalte ${colIndex + 1}: ${clues.join(", ")}`);
      clues.forEach(clue => {
        const span = document.createElement("span");
        span.textContent = clue;
        element.appendChild(span);
      });
      grid.appendChild(element);
    });
    model.rowClues.forEach((clues, rowIndex) => {
      const element = document.createElement("div");
      element.className = "row-clue";
      element.style.gridColumn = "1";
      element.style.gridRow = String(rowIndex + 2);
      element.setAttribute("aria-label", `Zeile ${rowIndex + 1}: ${clues.join(", ")}`);
      element.textContent = clues.join(" · ");
      grid.appendChild(element);
    });
    model.matrix.forEach((row, rowIndex) => {
      row.forEach((value, colIndex) => {
        const index = rowIndex * puzzle.size + colIndex;
        const mark = caseState.marks[index];
        const button = document.createElement("button");
        button.type = "button";
        button.className = "nonogram-cell" + (caseState.nonogramSolved && value ? " solution" : mark === 1 ? " filled" : mark === 2 ? " cross" : "");
        button.style.gridColumn = String(colIndex + 2);
        button.style.gridRow = String(rowIndex + 2);
        button.dataset.index = String(index);
        button.textContent = mark === 2 && !caseState.nonogramSolved ? "×" : "";
        button.disabled = caseState.nonogramSolved;
        const markName = mark === 1 ? "gefüllt" : mark === 2 ? "als leer markiert" : "leer";
        button.setAttribute("aria-label", `Zeile ${rowIndex + 1}, Spalte ${colIndex + 1}: ${markName}`);
        button.addEventListener("click", () => {
          const nextMark = (caseState.marks[index] + 1) % 3;
          caseState.marks[index] = nextMark;
          caseState.nonogramChecked = false;
          button.className = "nonogram-cell" + (nextMark === 1 ? " filled" : nextMark === 2 ? " cross" : "");
          button.textContent = nextMark === 2 ? "×" : "";
          const nextMarkName = nextMark === 1 ? "gefüllt" : nextMark === 2 ? "als leer markiert" : "leer";
          button.setAttribute("aria-label", `Zeile ${rowIndex + 1}, Spalte ${colIndex + 1}: ${nextMarkName}`);
          clearMessage();
          saveState();
          renderMessage();
        });
        grid.appendChild(button);
      });
    });

    document.getElementById("checkNonogram").addEventListener("click", () => {
      const result = core.checkNonogram(puzzle, caseState.marks);
      caseState.nonogramChecked = true;
      caseState.nonogramSolved = result.solved;
      if (result.solved) {
        setMessage("Das Beweisbild ist vollständig und eindeutig. Die Täterakte kann geöffnet werden.", "success");
      } else {
        setMessage(`Noch nicht gelöst: ${result.wrongFilled} falsch gefüllte und ${result.missing} fehlende Felder.`, "error");
      }
      render();
    });
    if (caseState.nonogramSolved) {
      document.getElementById("toAccusation").addEventListener("click", () => {
        caseState.stage = "accusation";
        clearMessage();
        render();
      });
    }
    bindResetCase();
  }

  function renderAccusation() {
    const puzzle = currentPuzzle();
    const caseState = currentCaseState();
    const suspects = puzzle.accusation.suspects.map(suspect => `<label class="suspect"><input type="radio" name="suspect" value="${suspect.id}"${caseState.accused === suspect.id ? " checked" : ""}><span><strong>${escapeHtml(suspect.name)}</strong><span>${escapeHtml(suspect.detail)}</span></span></label>`).join("");
    game.innerHTML = `<h3>3. Die Täterakte</h3><p class="game-description">Das Beweisbild ist entschlüsselt. Kombiniere es mit dem freigeschalteten Hinweis und wähle die Person, die zum Fall passt.</p>${evidenceHtml(puzzle)}<div class="accusation-clue"><strong>Entschlüsselter Hinweis:</strong> ${escapeHtml(puzzle.accusation.clue)}</div><form id="accusationForm"><div class="suspects">${suspects}</div><div class="actions"><button class="btn btn-primary" type="submit">Anklage prüfen</button>${resetCaseButton()}</div></form>`;
    document.querySelectorAll('input[name="suspect"]').forEach(input => {
      input.addEventListener("change", () => {
        caseState.accused = input.value;
        clearMessage();
        saveState();
        renderMessage();
      });
    });
    document.getElementById("accusationForm").addEventListener("submit", event => {
      event.preventDefault();
      if (!caseState.accused) {
        setMessage("Wähle zuerst eine verdächtige Person aus.", "error");
        renderMessage();
        return;
      }
      if (!core.validateAccusation(puzzle, caseState.accused)) {
        setMessage("Diese Anklage passt nicht zu Beweisbild und Täterakte. Prüfe Zugang und Hinweise noch einmal.", "error");
        renderMessage();
        return;
      }
      caseState.solved = true;
      caseState.stage = "solved";
      const index = CASES.findIndex(item => item.id === puzzle.id);
      state.unlockedIndex = Math.max(state.unlockedIndex, Math.min(CASES.length - 1, index + 1));
      setMessage("Fall gelöst. Die Anklage passt zu allen entschlüsselten Hinweisen.", "success");
      render();
    });
    bindResetCase();
  }

  function renderSolved() {
    const puzzle = currentPuzzle();
    const index = CASES.findIndex(item => item.id === puzzle.id);
    const hasNext = index < CASES.length - 1;
    game.innerHTML = `<div class="solved-panel"><div class="solved-icon">${hasNext ? "🔓" : "🏆"}</div><h3>${hasNext ? "Fall gelöst" : "Alle drei Fälle gelöst"}</h3><p>${escapeHtml(puzzle.solutionText)}</p><p>${hasNext ? "Der nächste Kriminalfall ist jetzt freigeschaltet." : "Du hast den kompletten spielbaren Prototyp abgeschlossen."}</p></div>${evidenceHtml(puzzle)}<div class="actions">${hasNext ? '<button class="btn btn-primary" id="nextCase" type="button">Nächsten Fall öffnen →</button>' : '<button class="btn btn-primary" id="nextCase" type="button">Zum ersten Fall</button>'}${resetCaseButton()}</div>`;
    document.getElementById("nextCase").addEventListener("click", () => {
      state.currentCaseId = CASES[hasNext ? index + 1 : 0].id;
      clearMessage();
      render();
    });
    bindResetCase();
  }

  function render() {
    renderTabs();
    renderCaseHeader();
    const caseState = currentCaseState();
    if (caseState.solved || caseState.stage === "solved") renderSolved();
    else if (caseState.stage === "nonogram") renderNonogram();
    else if (caseState.stage === "accusation") renderAccusation();
    else renderCrossword();
    renderMessage();
    saveState();
  }

  document.getElementById("resetAll").addEventListener("click", () => {
    if (!window.confirm("Wirklich den gesamten Mordogramm-Fortschritt löschen?")) return;
    state = freshState();
    clearMessage();
    render();
  });

  render();
})();
