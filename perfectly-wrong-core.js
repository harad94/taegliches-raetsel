(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.PerfectlyWrongCore = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const VERSION = 1;
  const LIMITS = { question: 200, answer: 120, author: 40 };
  const MAX_ENCODED_LENGTH = 6000;

  function normalizeText(value) {
    return String(value ?? "")
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function textLength(value) {
    return Array.from(value).length;
  }

  function comparableAnswer(value) {
    return normalizeText(value).toLocaleLowerCase("de-DE");
  }

  function validateRound(input) {
    const round = {
      question: normalizeText(input && input.question),
      correctAnswer: normalizeText(input && input.correctAnswer),
      fakeAnswer: normalizeText(input && input.fakeAnswer),
      author: normalizeText(input && input.authorName)
    };
    const errors = [];
    if (!round.question) errors.push("Bitte gib eine Quizfrage ein.");
    if (!round.correctAnswer) errors.push("Bitte gib die richtige Antwort ein.");
    if (!round.fakeAnswer) errors.push("Bitte gib deine erfundene Antwort ein.");
    if (textLength(round.question) > LIMITS.question) errors.push(`Die Frage darf höchstens ${LIMITS.question} Zeichen lang sein.`);
    if (textLength(round.correctAnswer) > LIMITS.answer || textLength(round.fakeAnswer) > LIMITS.answer) {
      errors.push(`Jede Antwort darf höchstens ${LIMITS.answer} Zeichen lang sein.`);
    }
    if (textLength(round.author) > LIMITS.author) errors.push(`Der Name darf höchstens ${LIMITS.author} Zeichen lang sein.`);
    if (round.correctAnswer && comparableAnswer(round.correctAnswer) === comparableAnswer(round.fakeAnswer)) {
      errors.push("Die richtige und die erfundene Antwort müssen verschieden sein.");
    }
    return { valid: errors.length === 0, errors, round };
  }

  function createRound(input, random = Math.random) {
    const validation = validateRound(input);
    if (!validation.valid) throw new Error(validation.errors.join(" "));
    const randomValue = Number(random());
    if (!Number.isFinite(randomValue) || randomValue < 0 || randomValue >= 1) {
      throw new Error("Der Zufallswert muss zwischen 0 und 1 liegen.");
    }
    const correctFirst = randomValue < 0.5;
    return {
      v: VERSION,
      question: validation.round.question,
      author: validation.round.author,
      answers: correctFirst
        ? [validation.round.correctAnswer, validation.round.fakeAnswer]
        : [validation.round.fakeAnswer, validation.round.correctAnswer],
      correct: correctFirst ? 0 : 1
    };
  }

  function validatePayload(payload) {
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) throw new Error("Ungültige Runde.");
    if (payload.v !== VERSION) throw new Error("Diese Link-Version wird nicht unterstützt.");
    if (typeof payload.question !== "string" || typeof payload.author !== "string") throw new Error("Ungültige Fragendaten.");
    if (!Array.isArray(payload.answers) || payload.answers.length !== 2 || payload.answers.some(answer => typeof answer !== "string")) {
      throw new Error("Es werden genau zwei Antworten benötigt.");
    }
    if (payload.correct !== 0 && payload.correct !== 1) throw new Error("Ungültige Lösungsposition.");
    const validation = validateRound({
      question: payload.question,
      correctAnswer: payload.answers[payload.correct],
      fakeAnswer: payload.answers[1 - payload.correct],
      authorName: payload.author
    });
    if (!validation.valid) throw new Error(validation.errors.join(" "));
    return {
      v: VERSION,
      question: validation.round.question,
      author: validation.round.author,
      answers: payload.answers.map(normalizeText),
      correct: payload.correct
    };
  }

  function bytesToBinary(bytes) {
    let binary = "";
    bytes.forEach(byte => {
      binary += String.fromCharCode(byte);
    });
    return binary;
  }

  function encodeRound(round) {
    const clean = validatePayload(round);
    const bytes = new TextEncoder().encode(JSON.stringify(clean));
    const encoded = btoa(bytesToBinary(bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
    if (encoded.length > MAX_ENCODED_LENGTH) throw new Error("Die Runde ist für einen Link zu lang.");
    return encoded;
  }

  function decodeRound(encoded) {
    if (typeof encoded !== "string" || !encoded || encoded.length > MAX_ENCODED_LENGTH || !/^[A-Za-z0-9_-]+$/.test(encoded)) {
      throw new Error("Ungültiger Link-Code.");
    }
    try {
      const base64 = encoded.replace(/-/g, "+").replace(/_/g, "/");
      const padded = base64 + "=".repeat((4 - base64.length % 4) % 4);
      const binary = atob(padded);
      const bytes = Uint8Array.from(binary, character => character.charCodeAt(0));
      const payload = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
      return validatePayload(payload);
    } catch (error) {
      if (error instanceof Error && error.message && !error.message.startsWith("Ungültig") && !error.message.startsWith("Diese Link")) {
        throw new Error("Der Link ist beschädigt oder unvollständig.");
      }
      throw error;
    }
  }

  function createShareUrl(baseUrl, round) {
    const base = String(baseUrl).split("#")[0];
    return `${base}#runde=${encodeRound(round)}`;
  }

  function roundFromHash(hash) {
    const normalized = String(hash ?? "").replace(/^#/, "");
    if (!normalized.startsWith("runde=")) throw new Error("Im Link fehlt eine Spielrunde.");
    return decodeRound(normalized.slice("runde=".length));
  }

  function evaluateChoice(round, selectedIndex) {
    const clean = validatePayload(round);
    if (selectedIndex !== 0 && selectedIndex !== 1) throw new Error("Bitte wähle Antwort A oder B.");
    return {
      selectedIndex,
      correctIndex: clean.correct,
      fakeIndex: 1 - clean.correct,
      correct: selectedIndex === clean.correct
    };
  }

  return {
    VERSION,
    LIMITS,
    MAX_ENCODED_LENGTH,
    normalizeText,
    validateRound,
    createRound,
    validatePayload,
    encodeRound,
    decodeRound,
    createShareUrl,
    roundFromHash,
    evaluateChoice
  };
});
