(function () {
  "use strict";

  const core = window.PerfectlyWrongCore;
  const baseUrl = window.location.href.split("#")[0];
  const byId = id => document.getElementById(id);
  const views = {
    creator: byId("creatorView"),
    player: byId("playerView"),
    invalid: byId("invalidView")
  };
  let currentRound = null;
  let selectedIndex = null;
  let lastShareUrl = "";
  let lastShareQuestion = "";
  let resultCopyText = "";

  function showView(name) {
    Object.entries(views).forEach(([viewName, element]) => {
      element.hidden = viewName !== name;
    });
  }

  function setMessage(text, type = "info", element = byId("message")) {
    element.textContent = text;
    element.className = "message" + (text ? ` show ${type}` : "");
  }

  function clearMessage() {
    setMessage("", "info");
  }

  function scrollToElement(element) {
    const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest" });
  }

  function secureRandom() {
    if (window.crypto && window.crypto.getRandomValues) {
      const values = new Uint32Array(1);
      window.crypto.getRandomValues(values);
      return values[0] / 4294967296;
    }
    return Math.random();
  }

  function fallbackCopy(text) {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const copied = document.execCommand("copy");
    textarea.remove();
    if (!copied) throw new Error("Kopieren wird nicht unterstützt.");
  }

  async function copyText(text, successMessage) {
    try {
      if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(text);
      else fallbackCopy(text);
      setMessage(successMessage, "success");
    } catch {
      setMessage("Kopieren war nicht möglich. Markiere den Text bitte manuell und kopiere ihn.", "error");
    }
  }

  function creatorInput() {
    return {
      authorName: byId("authorName").value,
      question: byId("question").value,
      correctAnswer: byId("correctAnswer").value,
      fakeAnswer: byId("fakeAnswer").value
    };
  }

  function renderPlayer() {
    selectedIndex = null;
    resultCopyText = "";
    byId("resultCard").hidden = true;
    byId("answerForm").hidden = false;
    byId("submitAnswer").disabled = false;
    byId("authorBadge").textContent = currentRound.author ? `Duell von ${currentRound.author}` : "Ein Perfectly-Wrong-Duell";
    byId("playerQuestion").textContent = currentRound.question;
    const container = byId("answers");
    container.innerHTML = "";
    currentRound.answers.forEach((answer, index) => {
      const label = document.createElement("label");
      label.className = "answer-option";
      const input = document.createElement("input");
      input.type = "radio";
      input.name = "answer";
      input.value = String(index);
      input.id = `answer-${index}`;
      input.addEventListener("change", () => {
        selectedIndex = index;
        clearMessage();
      });
      const letter = document.createElement("span");
      letter.className = "answer-letter";
      letter.textContent = index === 0 ? "A" : "B";
      letter.setAttribute("aria-hidden", "true");
      const text = document.createElement("span");
      text.className = "answer-text";
      text.textContent = answer;
      label.appendChild(input);
      label.appendChild(letter);
      label.appendChild(text);
      container.appendChild(label);
    });
  }

  function renderResult(evaluation) {
    const author = currentRound.author || "dem Mitspieler";
    const selectedLetter = evaluation.selectedIndex === 0 ? "A" : "B";
    const correctLetter = evaluation.correctIndex === 0 ? "A" : "B";
    byId("answerForm").querySelectorAll("input").forEach(input => {
      input.disabled = true;
    });
    byId("submitAnswer").disabled = true;
    Array.from(byId("answers").children).forEach((label, index) => {
      const role = index === evaluation.correctIndex ? "correct" : "fake";
      label.classList.add(role);
      if (index === evaluation.selectedIndex) label.classList.add("selected");
      const tag = document.createElement("span");
      tag.className = "answer-tag";
      tag.textContent = role === "correct" ? "Richtige Antwort" : `Erfunden von ${author}`;
      label.querySelector(".answer-text").appendChild(tag);
    });

    const resultCard = byId("resultCard");
    resultCard.className = `card result-card ${evaluation.correct ? "correct" : "wrong"}`;
    byId("resultIcon").textContent = evaluation.correct ? "🎯" : "🎭";
    byId("resultTitle").textContent = evaluation.correct ? "Richtig erkannt!" : "Glaubwürdig – aber falsch!";
    byId("resultText").textContent = evaluation.correct
      ? `Du hast die echte Antwort bei ${selectedLetter} gewählt.`
      : `Bei ${selectedLetter} stand die erfundene Antwort. Die echte Lösung war bei ${correctLetter}.`;

    const reveal = byId("revealAnswers");
    reveal.innerHTML = "";
    currentRound.answers.forEach((answer, index) => {
      const role = index === evaluation.correctIndex ? "correct" : "fake";
      const item = document.createElement("div");
      item.className = `reveal-item ${role}`;
      const label = document.createElement("strong");
      label.className = "reveal-label";
      label.textContent = role === "correct" ? "Richtige Antwort" : `Erfundene Antwort von ${author}`;
      const text = document.createElement("span");
      text.textContent = `${index === 0 ? "A" : "B"} · ${answer}`;
      item.appendChild(label);
      item.appendChild(text);
      reveal.appendChild(item);
    });

    resultCopyText = [
      `Perfectly Wrong: ${currentRound.question}`,
      "",
      `Meine Wahl: ${selectedLetter} · ${currentRound.answers[evaluation.selectedIndex]}`,
      evaluation.correct ? "Das war richtig!" : "Das war die erfundene Antwort.",
      `Richtige Antwort: ${currentRound.answers[evaluation.correctIndex]}`,
      `Erfunden von: ${author}`
    ].join("\n");
    resultCard.hidden = false;
    clearMessage();
    scrollToElement(resultCard);
  }

  byId("creatorForm").addEventListener("submit", event => {
    event.preventDefault();
    const input = creatorInput();
    const validation = core.validateRound(input);
    if (!validation.valid) {
      setMessage(validation.errors.join(" "), "error");
      return;
    }
    try {
      const round = core.createRound(input, secureRandom);
      lastShareUrl = core.createShareUrl(baseUrl, round);
      lastShareQuestion = round.question;
      byId("shareUrl").value = lastShareUrl;
      byId("testLink").href = lastShareUrl;
      byId("shareCard").hidden = false;
      clearMessage();
      scrollToElement(byId("shareCard"));
    } catch (error) {
      setMessage(error.message, "error");
    }
  });

  byId("creatorForm").addEventListener("input", clearMessage);
  byId("shareUrl").addEventListener("click", event => event.target.select());
  byId("copyLink").addEventListener("click", () => {
    if (lastShareUrl) copyText(lastShareUrl, "Duell-Link kopiert. Jetzt nur noch verschicken!");
  });
  byId("shareLink").addEventListener("click", async () => {
    if (!lastShareUrl || !navigator.share) return;
    try {
      await navigator.share({
        title: "Perfectly Wrong",
        text: `Rate mit: ${lastShareQuestion}`,
        url: lastShareUrl
      });
    } catch (error) {
      if (error.name !== "AbortError") setMessage("Teilen war nicht möglich. Kopiere den Link bitte stattdessen.", "error");
    }
  });
  byId("answerForm").addEventListener("submit", event => {
    event.preventDefault();
    if (selectedIndex === null) {
      setMessage("Wähle zuerst Antwort A oder B.", "error");
      return;
    }
    renderResult(core.evaluateChoice(currentRound, selectedIndex));
  });
  byId("copyResult").addEventListener("click", () => {
    if (resultCopyText) copyText(resultCopyText, "Ergebnis kopiert. Du kannst es jetzt zurückschicken.");
  });

  ["newRoundCreator", "newRoundPlayer", "invalidNewRound"].forEach(id => {
    byId(id).href = baseUrl;
  });
  byId("shareLink").hidden = typeof navigator.share !== "function";
  if (window.location.protocol === "file:") {
    setMessage(
      "Du öffnest die Datei lokal. Ein erzeugter file-Link funktioniert nicht auf dem Handy deines Mannes. Für ein echtes Duell nutze die HTTP(S)-Version, zum Beispiel über GitHub Pages.",
      "info",
      byId("protocolNotice")
    );
  }
  if (window.location.hash) {
    try {
      currentRound = core.roundFromHash(window.location.hash);
      renderPlayer();
      showView("player");
    } catch {
      showView("invalid");
    }
  } else {
    showView("creator");
  }
})();
