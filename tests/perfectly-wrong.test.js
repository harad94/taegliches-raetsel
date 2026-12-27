const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const core = require("../perfectly-wrong-core.js");

const root = path.join(__dirname, "..");

function validInput() {
  return {
    authorName: "Sam",
    question: "Welcher Planet ist der Sonne am nächsten?",
    correctAnswer: "Merkur",
    fakeAnswer: "Venus"
  };
}

function encodePayload(payload) {
  return Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
}

test("Pflichtfelder und Längen werden validiert", () => {
  assert.equal(core.validateRound(validInput()).valid, true);
  assert.equal(core.validateRound({}).valid, false);
  assert.equal(core.validateRound({ ...validInput(), question: "x".repeat(201) }).valid, false);
  assert.equal(core.validateRound({ ...validInput(), correctAnswer: "x".repeat(121) }).valid, false);
  assert.equal(core.validateRound({ ...validInput(), fakeAnswer: "x".repeat(121) }).valid, false);
  assert.equal(core.validateRound({ ...validInput(), authorName: "x".repeat(41) }).valid, false);
});

test("weiße Abstände werden normalisiert und identische Antworten abgelehnt", () => {
  const normalized = core.validateRound({
    ...validInput(),
    question: "  Welcher   Planet\nist der Sonne am nächsten?  "
  });
  assert.equal(normalized.round.question, "Welcher Planet ist der Sonne am nächsten?");
  assert.equal(core.validateRound({ ...validInput(), fakeAnswer: "  merkur  " }).valid, false);
});

test("die richtige Antwort wird deterministisch auf A oder B verteilt", () => {
  const first = core.createRound(validInput(), () => 0);
  assert.deepEqual(first.answers, ["Merkur", "Venus"]);
  assert.equal(first.correct, 0);
  const second = core.createRound(validInput(), () => 0.999);
  assert.deepEqual(second.answers, ["Venus", "Merkur"]);
  assert.equal(second.correct, 1);
  assert.equal(core.createRound(validInput(), () => 0.5).correct, 1);
  assert.throws(() => core.createRound(validInput(), () => -0.1));
  assert.throws(() => core.createRound(validInput(), () => 1));
  assert.throws(() => core.createRound(validInput(), () => Number.NaN));
});

test("Unicode, Emojis und HTML-ähnlicher Text überstehen den Link-Rundlauf", () => {
  const round = core.createRound({
    authorName: "Jürgen 🕵️",
    question: "Welche Stadt liegt an der Spree? <script>alert('nein')</script> 🌞",
    correctAnswer: "Berlin",
    fakeAnswer: "Köln"
  }, () => 0.8);
  const encoded = core.encodeRound(round);
  assert.match(encoded, /^[A-Za-z0-9_-]+$/);
  assert.equal(encoded.includes("="), false);
  assert.deepEqual(core.decodeRound(encoded), round);
});

test("maximale Eingabelängen bleiben als Link lesbar", () => {
  const round = core.createRound({
    authorName: "🔎".repeat(core.LIMITS.author),
    question: "🌞".repeat(core.LIMITS.question),
    correctAnswer: "ä".repeat(core.LIMITS.answer),
    fakeAnswer: "ö".repeat(core.LIMITS.answer)
  }, () => 0.2);
  const encoded = core.encodeRound(round);
  assert.equal(encoded.length <= core.MAX_ENCODED_LENGTH, true);
  assert.deepEqual(core.decodeRound(encoded), round);
});

test("beschädigte und manipulierte Link-Daten werden abgelehnt", () => {
  assert.throws(() => core.decodeRound(""));
  assert.throws(() => core.decodeRound("%%%"));
  assert.throws(() => core.decodeRound("a".repeat(core.MAX_ENCODED_LENGTH + 1)));
  const round = core.createRound(validInput(), () => 0);
  assert.throws(() => core.decodeRound(encodePayload({ ...round, v: 99 })));
  assert.throws(() => core.decodeRound(encodePayload({ ...round, correct: 2 })));
  assert.throws(() => core.decodeRound(encodePayload({ ...round, answers: ["nur eine"] })));
  assert.throws(() => core.decodeRound(encodePayload({ ...round, answers: ["gleich", "gleich"] })));
  assert.throws(() => core.decodeRound(encodePayload({ ...round, author: undefined })));
});

test("Share-URLs entfernen alte Fragmente und lassen sich wieder lesen", () => {
  const round = core.createRound(validInput(), () => 0.7);
  const url = core.createShareUrl("https://example.test/perfectly-wrong.html#alt", round);
  assert.equal(url.startsWith("https://example.test/perfectly-wrong.html#runde="), true);
  assert.equal(url.includes("#alt"), false);
  assert.deepEqual(core.roundFromHash(new URL(url).hash), round);
  assert.throws(() => core.roundFromHash("#andere=" + core.encodeRound(round)));
});

test("die Auswertung erkennt richtige und erfundene Antworten", () => {
  const round = core.createRound(validInput(), () => 0.9);
  assert.deepEqual(core.evaluateChoice(round, 1), {
    selectedIndex: 1,
    correctIndex: 1,
    fakeIndex: 0,
    correct: true
  });
  assert.equal(core.evaluateChoice(round, 0).correct, false);
  assert.throws(() => core.evaluateChoice(round, 2));
});

test("beide zufälligen Positionen funktionieren im kompletten Rundenverlauf", () => {
  [0, 0.999].forEach(randomValue => {
    const round = core.createRound(validInput(), () => randomValue);
    const url = core.createShareUrl("https://example.test/play", round);
    const decoded = core.roundFromHash(new URL(url).hash);
    [0, 1].forEach(selected => {
      const result = core.evaluateChoice(decoded, selected);
      assert.equal(result.correct, selected === decoded.correct);
      assert.equal(result.fakeIndex, 1 - decoded.correct);
    });
  });
});

test("HTML und UI sind lokal, ohne Antwort-Speicherung und mit vorhandenen Referenzen", () => {
  const html = fs.readFileSync(path.join(root, "perfectly-wrong.html"), "utf8");
  const uiSource = fs.readFileSync(path.join(root, "perfectly-wrong.js"), "utf8");
  const coreSource = fs.readFileSync(path.join(root, "perfectly-wrong-core.js"), "utf8");
  assert.doesNotThrow(() => new Function(uiSource));
  assert.equal(html.includes("https://"), false);
  assert.equal(html.includes("http://"), false);
  assert.equal(uiSource.includes("localStorage"), false);
  assert.equal(coreSource.includes("localStorage"), false);
  const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(match => match[1]);
  assert.deepEqual(scripts, ["perfectly-wrong-core.js", "perfectly-wrong.js"]);
  scripts.forEach(script => assert.equal(fs.existsSync(path.join(root, script)), true));
  const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
  assert.equal(index.includes('href="perfectly-wrong.html"'), true);
});
