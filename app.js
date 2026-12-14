// CET-6 Reading Review Assistant — prototype (local only)
// Grok status: NOT connected. No API key, no network call, no account.
// Evidence / distractor explanations are only pre-written for the
// original sample below. In paste mode they must be entered manually
// or left blank; the app never guesses an answer when no passage
// or no answer is provided.

const SAMPLE = {
  title: "Riverside Library — original sample question",
  passage:
    "When the Riverside Library reopened after a year of repairs, its managers did not simply restore the old reading rooms. They turned one wing into a workshop space where local residents could learn bookbinding, 3D printing, and basic coding. Some longtime visitors worried that the noise would drive away quiet readers. In the first six months, however, visits rose by 30%, and the number of people borrowing books also increased. The library's director said the change worked because the workshops gave people a reason to come in regularly, and once they were inside, many of them wandered into the stacks.",
  stem: "What does the passage mainly suggest about the library's workshop space?",
  options: {
    A: "It replaced the library's book collection.",
    B: "It discouraged longtime visitors from returning.",
    C: "It helped bring more people into the library and increased borrowing.",
    D: "It was created mainly to raise money for repairs.",
  },
  answer: "C",
  evidence: [
    "visits rose by 30%, and the number of people borrowing books also increased.",
    "the workshops gave people a reason to come in regularly",
  ],
  distractors: {
    A: "Wrong: the passage only says one wing was turned into a workshop space. It does not say the book collection was replaced, and borrowing actually increased.",
    B: "Wrong: some longtime visitors only worried that noise would drive away quiet readers. The passage reports visits rose, with no evidence that visitors stopped returning.",
    C: "",
    D: "Wrong: the repairs happened before the reopening. The passage never says the workshop was created to raise money for repairs.",
  },
};

// Small curated dictionary. Words not in this map are reported as
// "unknown — needs a human definition" instead of inventing one.
const VOCAB = {
  mainly: "主要地",
  suggest: "表明；暗示",
  passage: "文章；段落",
  library: "图书馆",
  workshop: "工作坊；车间",
  space: "空间；场地",
  replaced: "取代；替换",
  book: "书；书籍",
  collection: "藏书；馆藏",
  discouraged: "使气馁；打击",
  longtime: "长期的；多年的",
  visitors: "访客；参观者",
  returning: "回来；返回",
  return: "回来；返回",
  helped: "帮助",
  bring: "带来",
  more: "更多",
  people: "人们",
  increased: "增加",
  borrowing: "借阅",
  created: "创建；设立",
  raise: "筹集；筹措",
  money: "钱；资金",
  repairs: "修缮；修理",
  reopened: "重新开放",
  managers: "管理人员",
  restore: "恢复；修复",
  reading: "阅读",
  rooms: "房间",
  turned: "变成；转变",
  wing: "侧翼；厢房",
  local: "当地的",
  residents: "居民",
  learn: "学习",
  bookbinding: "书籍装订",
  printing: "印刷；打印",
  coding: "编程",
  worried: "担心",
  noise: "噪音",
  drive: "赶走；驱赶",
  away: "离开",
  quiet: "安静的",
  readers: "读者",
  visits: "到访；访问",
  rose: "上升；增加",
  number: "数量",
  director: "馆长；主管",
  change: "变化；改变",
  worked: "奏效；起作用",
  reason: "原因；理由",
  regularly: "定期地；经常地",
  wandered: "漫步；闲逛",
  stacks: "书架区",
};

const STOPWORDS = new Set([
  "a", "an", "the", "what", "does", "do", "did", "is", "was", "were",
  "it", "its", "in", "into", "of", "about", "and", "or", "to", "for",
  "by", "with", "after", "before", "when", "where", "who", "that",
  "this", "these", "those", "be", "been", "are", "as", "at", "on",
  "from", "but", "however", "also", "many", "some", "one", "once",
]);

function tokenize(text) {
  const words = (text || "").toLowerCase().match(/[a-z]+(?:'[a-z]+)?/g) || [];
  const seen = new Set();
  const out = [];
  for (const w of words) {
    const base = w.replace(/'s$/, "");
    if (STOPWORDS.has(base) || seen.has(base)) continue;
    seen.add(base);
    out.push(base);
  }
  return out;
}

function lookup(word) {
  if (VOCAB[word]) return { word, zh: VOCAB[word], known: true };
  return { word, zh: "未收录，需人工补充", known: false };
}

function groupVocab(stem, options) {
  const groups = { stem: tokenize(stem).map(lookup) };
  for (const key of ["A", "B", "C", "D"]) {
    groups[key] = tokenize(options[key] || "").map(lookup);
  }
  return groups;
}

function buildReviewCard(input) {
  const passage = (input.passage || "").trim();
  if (!passage) {
    return { error: "NO_PASSAGE", message: "No passage provided. Paste a passage first — the app will not guess an answer." };
  }
  const stem = (input.stem || "").trim();
  const options = input.options || {};
  const answer = (input.answer || "").trim().toUpperCase() || null;
  if (!stem || !options.A || !options.B || !options.C || !options.D) {
    return { error: "INCOMPLETE", message: "Stem and options A–D are required." };
  }
  const vocab = groupVocab(stem, options);
  return {
    title: input.title || "CET-6 Reading Review Card",
    passage,
    stem,
    options,
    answer, // null when not provided — never guessed
    answerProvided: Boolean(answer),
    evidence: input.evidence || [],
    distractors: input.distractors || {},
    vocab,
    grokConnected: false,
    mode: input.mode || "paste",
  };
}

function analyzeSample() {
  const card = buildReviewCard({ ...SAMPLE, mode: "sample" });
  card.evidence = SAMPLE.evidence;
  card.distractors = SAMPLE.distractors;
  return card;
}

function csvEscape(v) {
  return '"' + String(v ?? "").replace(/"/g, '""') + '"';
}

function exportMarkdown(card) {
  if (card.error) return "# Error\n\n" + card.message + "\n";
  const vocabLine = (list) =>
    list.map((x) => `${x.word}（${x.zh}）`).join("； ") || "—";
  const distractor = (k) =>
    k === card.answer ? "（正确项）" : card.distractors[k] || "未填写：需人工填写或待 Grok 接入后生成。";
  return [
    `# ${card.title}`,
    ``,
    `Mode: ${card.mode} | Grok connected: ${card.grokConnected ? "yes" : "no"} | Answer provided: ${card.answerProvided ? card.answer : "no — not guessed"}`,
    ``,
    `## Passage`,
    ``,
    card.passage,
    ``,
    `## Question`,
    ``,
    card.stem,
    ``,
    `- A. ${card.options.A}`,
    `- B. ${card.options.B}`,
    `- C. ${card.options.C}`,
    `- D. ${card.options.D}`,
    ``,
    `## Evidence for the correct option${card.answer ? ` (${card.answer})` : ""}`,
    ``,
    card.answer
      ? card.evidence.map((q) => `- “${q}”`).join("\n") || "—"
      : "Answer not provided, so no correct option is asserted.",
    ``,
    `## Why each distractor is wrong`,
    ``,
    `- A. ${distractor("A")}`,
    `- B. ${distractor("B")}`,
    `- C. ${distractor("C")}`,
    `- D. ${distractor("D")}`,
    ``,
    `## Vocabulary — grouped`,
    ``,
    `- Stem: ${vocabLine(card.vocab.stem)}`,
    `- A: ${vocabLine(card.vocab.A)}`,
    `- B: ${vocabLine(card.vocab.B)}`,
    `- C: ${vocabLine(card.vocab.C)}`,
    `- D: ${vocabLine(card.vocab.D)}`,
    ``,
  ].join("\n");
}

function exportCSV(card) {
  if (card.error) return "error\n" + csvEscape(card.message) + "\n";
  const vocabLine = (list) =>
    list.map((x) => `${x.word}=${x.zh}`).join("; ");
  const header = ["title", "mode", "grok_connected", "stem", "option_a", "option_b", "option_c", "option_d", "answer", "evidence", "distractor_a", "distractor_b", "distractor_c", "distractor_d", "vocab_stem", "vocab_a", "vocab_b", "vocab_c", "vocab_d"].join(",") + "\n";
  const row = [
    card.title, card.mode, card.grokConnected, card.stem,
    card.options.A, card.options.B, card.options.C, card.options.D,
    card.answer || "",
    (card.evidence || []).join(" | "),
    card.distractors.A || "", card.distractors.B || "",
    card.distractors.C || "", card.distractors.D || "",
    vocabLine(card.vocab.stem), vocabLine(card.vocab.A),
    vocabLine(card.vocab.B), vocabLine(card.vocab.C), vocabLine(card.vocab.D),
  ].map(csvEscape).join(",") + "\n";
  return header + row;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { SAMPLE, VOCAB, tokenize, lookup, groupVocab, buildReviewCard, analyzeSample, exportMarkdown, exportCSV };
}
if (typeof window !== "undefined") {
  window.CET6 = { SAMPLE, VOCAB, tokenize, lookup, groupVocab, buildReviewCard, analyzeSample, exportMarkdown, exportCSV };
}
