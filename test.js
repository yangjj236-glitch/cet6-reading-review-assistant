// Node tests for CET-6 Reading Review Assistant prototype.
// Run: node test/test.js
const assert = require("node:assert");
const { SAMPLE, groupVocab, buildReviewCard, analyzeSample, exportMarkdown, exportCSV } = require("./app.js");

let passed = 0;
function check(name, fn) {
  fn();
  passed++;
  console.log("PASS:", name);
}

// 1. Sample loads and is the original Riverside Library question.
check("sample loads with answer C", () => {
  assert.strictEqual(SAMPLE.answer, "C");
  assert.ok(SAMPLE.passage.includes("Riverside Library"));
  assert.ok(SAMPLE.passage.includes("visits rose by 30%"));
});

// 2. Vocabulary grouping: stem and A-D are non-empty and grouped separately.
check("vocab groups are separate and non-empty", () => {
  const g = groupVocab(SAMPLE.stem, SAMPLE.options);
  for (const k of ["stem", "A", "B", "C", "D"]) {
    assert.ok(Array.isArray(g[k]) && g[k].length > 0, k + " empty");
  }
  assert.ok(g.stem.some((x) => x.word === "mainly" && x.zh === "主要地"));
  assert.ok(g.A.some((x) => x.word === "replaced"));
  assert.ok(g.C.some((x) => x.word === "borrowing" && x.zh === "借阅"));
  // Unknown words are flagged, not invented.
  assert.strictEqual(groupVocab("zzzqqq", { A: "a", B: "b", C: "c", D: "d" }).stem[0].known, false);
});

// 3. Sample analysis: evidence is quoted from the passage.
check("sample evidence is quoted from passage", () => {
  const card = analyzeSample();
  assert.strictEqual(card.error, undefined);
  assert.strictEqual(card.mode, "sample");
  assert.strictEqual(card.grokConnected, false);
  assert.strictEqual(card.answer, "C");
  for (const q of card.evidence) assert.ok(SAMPLE.passage.includes(q), "evidence not in passage: " + q);
});

// 4. Distractors: every non-correct option has an explanation.
check("distractors explained for A, B, D", () => {
  const card = analyzeSample();
  for (const k of ["A", "B", "D"]) assert.ok(card.distractors[k] && card.distractors[k].length > 10, k);
});

// 5. No-passage guard: no guessing.
check("no passage returns NO_PASSAGE and no answer", () => {
  const r = buildReviewCard({ passage: "   ", stem: SAMPLE.stem, options: SAMPLE.options, answer: "C" });
  assert.strictEqual(r.error, "NO_PASSAGE");
  assert.strictEqual(r.answer, undefined);
});

// 6. No-answer case: correct option is not asserted.
check("no answer provided does not assert a correct option", () => {
  const r = buildReviewCard({ passage: SAMPLE.passage, stem: SAMPLE.stem, options: SAMPLE.options, answer: "" });
  assert.strictEqual(r.answer, null);
  assert.strictEqual(r.answerProvided, false);
  assert.ok(exportMarkdown(r).includes("Answer not provided"));
});

// 7. Exports contain expected fields.
check("markdown and csv exports contain question, evidence, vocab", () => {
  const card = analyzeSample();
  const md = exportMarkdown(card);
  const csv = exportCSV(card);
  assert.ok(md.includes("Riverside Library"));
  assert.ok(md.includes("visits rose by 30%"));
  assert.ok(md.includes("Vocabulary"));
  assert.ok(csv.includes("option_a"));
  assert.ok(csv.includes("borrowing=借阅"));
});

console.log(`\nAll ${passed} tests passed. Grok connected: false.`);
