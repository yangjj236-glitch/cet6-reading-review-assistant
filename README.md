# CET-6 Reading Review Assistant

A browser-only prototype for Chinese-speaking learners reviewing English reading-comprehension questions.

**[Try the live demo](https://cet6-reading-review-demo.uniqueearth1024.chatgpt.site)**

Load the original Riverside Library exercise to review vocabulary by question stem and by option, read supporting quotes and distractor explanations, and export a Markdown or CSV study card. You can also paste a passage and question of your own. The built-in dictionary flags words it does not cover. For pasted questions, supply the answer and review notes yourself: the app does not guess the correct option or generate explanations. The sample is original, not a CET-6 exam question.

## Run locally

Open `index.html` in a browser. No dependencies or API key are needed. All processing happens locally in the browser. The prototype does not upload input or call Grok.

## Run the tests

With Node.js installed, run `node test.js`. The seven checks cover the sample, vocabulary grouping, evidence, distractors, missing inputs, and exports.
