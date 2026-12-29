"use strict";

const cases = [
  {
    id: "01",
    title: "The runaway rank",
    file: "rank.js",
    difficulty: "LEVEL 01",
    category: "BOUNDARY CHECK",
    description: "A player's rank should stay between 0 and 5. Find the missing guard rails.",
    starter: `function getRank(points) {
  return Math.floor(points / 100);
}`,
    hints: [
      "Think about the lowest and highest values this function is allowed to return.",
      "The result needs two bounds: a floor of 0 and a ceiling of 5.",
      "Try nesting Math.floor inside Math.min(5, ...) and then Math.max(0, ...)."
    ],
    tests: [
      { label: "Rank is floored to a whole number", pattern: /Math\.floor\s*\(\s*points\s*\/\s*100\s*\)/ },
      { label: "Rank cannot exceed 5", pattern: /Math\.min\s*\(\s*5\s*,/ },
      { label: "Rank cannot drop below 0", pattern: /Math\.max\s*\(\s*0\s*,/ }
    ]
  },
  {
    id: "02",
    title: "The discount trap",
    file: "discount.js",
    difficulty: "LEVEL 02",
    category: "ARITHMETIC",
    description: "This checkout helper subtracts a percentage as if it were a currency amount.",
    starter: `function applyDiscount(price, discount) {
  return price - discount;
}`,
    hints: [
      "The discount argument represents a percentage, not a dollar amount.",
      "Convert the percentage into a decimal rate before applying it to the price.",
      "The discounted price is price multiplied by (1 - discount / 100)."
    ],
    tests: [
      { label: "Percentage is converted to a rate", pattern: /discount\s*\/\s*100/ },
      { label: "Rate is applied to the original price", pattern: /price\s*\*\s*\(\s*1\s*-\s*discount\s*\/\s*100\s*\)/ }
    ]
  },
  {
    id: "03",
    title: "The missing user",
    file: "users.js",
    difficulty: "LEVEL 03",
    category: "NULL SAFETY",
    description: "Some entries are empty. Counting active users should not crash on a missing record.",
    starter: `function countActive(users) {
  return users.filter(user => user.active).length;
}`,
    hints: [
      "One of the entries in users can be null or undefined.",
      "Check that each user exists before reading its active property.",
      "Add a short-circuit guard: user && user.active."
    ],
    tests: [
      { label: "Missing entries are checked before access", pattern: /user\s*&&\s*user\.active/ },
      { label: "Only matching users are counted", pattern: /\.filter\s*\(/ },
      { label: "The function returns a count", pattern: /\.length\b/ }
    ]
  }
];

const state = {
  activeIndex: 0,
  completed: new Set(),
  hintsUsed: new Map(),
  score: 0,
  streak: 0,
  checks: null
};

const elements = {
  missionList: document.querySelector("#mission-list"),
  caseId: document.querySelector("#case-id"),
  caseDifficulty: document.querySelector("#case-difficulty"),
  caseTitle: document.querySelector("#case-title"),
  caseDescription: document.querySelector("#case-description"),
  fileName: document.querySelector("#file-name"),
  editor: document.querySelector("#code-editor"),
  lineNumbers: document.querySelector("#line-numbers"),
  lineCount: document.querySelector("#line-count"),
  testList: document.querySelector("#test-list"),
  testCount: document.querySelector("#test-count"),
  testSummary: document.querySelector("#test-summary-value"),
  feedback: document.querySelector("#feedback"),
  coachMessage: document.querySelector("#coach-message"),
  score: document.querySelector("#score-value"),
  streak: document.querySelector("#streak-value"),
  progressLabel: document.querySelector("#progress-label"),
  progressFill: document.querySelector("#progress-fill"),
  runButton: document.querySelector("#run-button"),
  hintButton: document.querySelector("#hint-button"),
  resetButton: document.querySelector("#reset-button")
};

function activeCase() {
  return cases[state.activeIndex];
}

function renderMissions() {
  elements.missionList.innerHTML = cases.map((item, index) => {
    const solved = state.completed.has(item.id);
    const active = index === state.activeIndex;
    return `<button class="mission-item${active ? " is-active" : ""}" type="button" data-case-index="${index}" aria-current="${active ? "true" : "false"}">
      <span class="mission-number">${item.id}</span>
      <span class="mission-copy"><strong>${item.title}</strong><span>${item.category}</span></span>
      <span class="mission-status${solved ? " is-solved" : ""}" aria-label="${solved ? "Solved" : "Unsolved"}">${solved ? "OK" : "--"}</span>
    </button>`;
  }).join("");
}

function renderTests(results) {
  const item = activeCase();
  elements.testList.innerHTML = item.tests.map((test, index) => {
    const result = results ? results[index] : null;
    const statusClass = result === true ? " is-passed" : result === false ? " is-failed" : "";
    const marker = result === true ? "✓" : result === false ? "!" : "·";
    return `<div class="test-item${statusClass}">
      <span class="test-indicator" aria-hidden="true">${marker}</span>
      <span>${test.label}</span>
    </div>`;
  }).join("");
  const passed = results ? results.filter(Boolean).length : 0;
  elements.testCount.textContent = `${passed} / ${item.tests.length}`;
  elements.testSummary.textContent = results
    ? passed === item.tests.length ? "ALL CLEAR" : "NEEDS WORK"
    : "WAITING";
}

function updateEditorLines() {
  const count = elements.editor.value.split("\n").length;
  elements.lineNumbers.textContent = Array.from({ length: count }, (_, index) => index + 1).join("\n");
  elements.lineCount.textContent = `${count} LINE${count === 1 ? "" : "S"}`;
}

function setFeedback(message, kind) {
  elements.feedback.textContent = message;
  elements.feedback.className = `feedback${kind ? ` is-${kind}` : ""}`;
}

function renderCase() {
  const item = activeCase();
  state.checks = null;
  elements.caseId.textContent = `CASE ${item.id}`;
  elements.caseDifficulty.textContent = item.difficulty;
  elements.caseTitle.textContent = item.title;
  elements.caseDescription.textContent = item.description;
  elements.fileName.textContent = item.file;
  elements.editor.value = item.starter;
  elements.coachMessage.textContent = "Read the function carefully. I'll give you a nudge if you need one.";
  elements.hintButton.innerHTML = '<span class="spark-icon" aria-hidden="true">+</span>Ask AI coach';
  elements.hintButton.disabled = state.completed.has(item.id);
  elements.runButton.textContent = "";
  elements.runButton.innerHTML = '<span class="play-icon" aria-hidden="true"></span>Run diagnostics<span class="button-shortcut">CTRL + ENTER</span>';
  setFeedback(
    state.completed.has(item.id) ? "Case solved. You can revisit it or choose another mission." : "Patch the function, then run diagnostics to check your fix.",
    state.completed.has(item.id) ? "success" : ""
  );
  updateEditorLines();
  renderTests(null);
  renderMissions();
}

function updateScoreboard() {
  elements.score.textContent = String(state.score).padStart(3, "0");
  elements.streak.innerHTML = `${state.streak} <span>CASE${state.streak === 1 ? "" : "S"}</span>`;
  elements.progressLabel.textContent = `${state.completed.size} / ${cases.length} SOLVED`;
  elements.progressFill.style.width = `${(state.completed.size / cases.length) * 100}%`;
}

function runDiagnostics() {
  const item = activeCase();
  const results = item.tests.map(test => test.pattern.test(elements.editor.value));
  state.checks = results;
  renderTests(results);

  const passed = results.filter(Boolean).length;
  if (passed === item.tests.length) {
    const isNewSolve = !state.completed.has(item.id);
    if (isNewSolve) {
      const hintCount = state.hintsUsed.get(item.id) || 0;
      state.score += Math.max(40, 100 - hintCount * 20);
      state.completed.add(item.id);
      state.streak += 1;
      updateScoreboard();
      renderMissions();
    }
    elements.hintButton.disabled = true;
    setFeedback(isNewSolve ? "All checks passed. Clean fix. Case complete." : "All checks passed. This case is already in your solved files.", "success");
    elements.coachMessage.textContent = isNewSolve
      ? "Nice catch. Every check is green. Pick another case and keep your streak alive."
      : "This fix is solid. Revisit another mission whenever you're ready.";
    elements.runButton.innerHTML = '<span class="play-icon" aria-hidden="true"></span>Run again<span class="button-shortcut">ALL CHECKS GREEN</span>';
    return;
  }

  state.streak = 0;
  updateScoreboard();
  const remaining = item.tests.length - passed;
  setFeedback(`${remaining} check${remaining === 1 ? "" : "s"} still failing. Review the red items and try again.`, "error");
  elements.coachMessage.textContent = "The checks point to what is still missing. Compare each requirement with the code above.";
}

function revealHint() {
  const item = activeCase();
  const used = state.hintsUsed.get(item.id) || 0;
  const hintIndex = Math.min(used, item.hints.length - 1);
  elements.coachMessage.textContent = item.hints[hintIndex];
  state.hintsUsed.set(item.id, used + 1);
  elements.hintButton.textContent = used + 1 >= item.hints.length ? "Show final hint" : `Ask AI coach (${used + 1}/${item.hints.length})`;
}

function resetCase() {
  elements.editor.value = activeCase().starter;
  state.checks = null;
  elements.coachMessage.textContent = "Code reset. Take another look and patch the underlying logic.";
  setFeedback("Original code restored. Run diagnostics when you're ready.", "");
  updateEditorLines();
  renderTests(null);
}

elements.missionList.addEventListener("click", event => {
  const button = event.target.closest("[data-case-index]");
  if (!button) return;
  state.activeIndex = Number(button.dataset.caseIndex);
  renderCase();
});

elements.editor.addEventListener("input", updateEditorLines);
elements.runButton.addEventListener("click", runDiagnostics);
elements.hintButton.addEventListener("click", revealHint);
elements.resetButton.addEventListener("click", resetCase);

elements.editor.addEventListener("keydown", event => {
  if (event.key === "Tab") {
    event.preventDefault();
    const start = elements.editor.selectionStart;
    const end = elements.editor.selectionEnd;
    elements.editor.setRangeText("  ", start, end, "end");
    updateEditorLines();
  }
  if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
    event.preventDefault();
    runDiagnostics();
  }
});

updateScoreboard();
renderCase();
