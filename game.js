"use strict";

const cases = [
  {
    id: "01",
    title: "Approach calibration",
    file: "approach.js",
    difficulty: "CALIBRATE",
    category: "POSITIONING",
    description: "The arm is calculating its approach offset in the wrong direction.",
    starter: `function getApproachOffset(targetX, currentX) {
  return currentX - targetX;
}`,
    hints: [
      "An approach offset is the target coordinate relative to the current position.",
      "Swap the order of the two coordinates in the subtraction.",
      "Return targetX - currentX so the movement points toward the target."
    ],
    tests: [
      { label: "Offset is measured from current position", pattern: /targetX\s*-\s*currentX/ },
      { label: "Target coordinate is used", pattern: /targetX/ },
      { label: "Current coordinate is used", pattern: /currentX/ }
    ]
  },
  {
    id: "02",
    title: "Transfer speed limit",
    file: "transfer.js",
    difficulty: "TRANSFER",
    category: "SPEED CONTROL",
    description: "The transfer routine can exceed the bay's 40-unit speed limit.",
    starter: `function setTransferSpeed(speed) {
  return speed;
}`,
    hints: [
      "The bay enforces a maximum speed of 40 units.",
      "Clamp the requested speed before returning it.",
      "Use Math.min(speed, 40) to keep the transfer within its limit."
    ],
    tests: [
      { label: "Speed is clamped to the bay limit", pattern: /Math\.min\s*\(\s*speed\s*,\s*40\s*\)/ },
      { label: "Requested speed remains an input", pattern: /function\s+setTransferSpeed\s*\(\s*speed\s*\)/ }
    ]
  },
  {
    id: "03",
    title: "Obstacle interlock",
    file: "safety.js",
    difficulty: "SAFETY",
    category: "COLLISION CHECK",
    description: "The arm should move only when enabled and the obstacle sensor is clear.",
    starter: `function canMove(isEnabled, obstacleDetected) {
  return isEnabled || obstacleDetected;
}`,
    hints: [
      "Both conditions must be true for movement to be allowed.",
      "A detected obstacle must block the move.",
      "Use isEnabled && !obstacleDetected."
    ],
    tests: [
      { label: "Robot must be enabled", pattern: /isEnabled\s*&&/ },
      { label: "Obstacle detection blocks movement", pattern: /!\s*obstacleDetected/ },
      { label: "Both safety conditions are combined", pattern: /isEnabled\s*&&\s*!\s*obstacleDetected/ }
    ]
  },
  {
    id: "04",
    title: "Precision placement",
    file: "placement.js",
    difficulty: "PRECISION",
    category: "ENDPOINT CONTROL",
    description: "The gripper endpoint is rounded down, causing placement drift.",
    starter: `function getPlacementPoint(position, offset) {
  return Math.floor(position + offset);
}`,
    hints: [
      "The endpoint needs the nearest whole unit, not always the lower one.",
      "Use the standard nearest-integer rounding operation.",
      "Replace Math.floor with Math.round for the placement coordinate."
    ],
    tests: [
      { label: "Placement uses nearest-unit rounding", pattern: /Math\.round\s*\(\s*position\s*\+\s*offset\s*\)/ },
      { label: "Endpoint uses both position and offset", pattern: /position\s*\+\s*offset/ }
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
  levelTabs: document.querySelector(".level-tabs"),
  programPanel: document.querySelector("#program-panel"),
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
  viewportState: document.querySelector("#viewport-state"),
  systemLog: document.querySelector("#system-log"),
  logBuffer: document.querySelector("#log-buffer"),
  runButton: document.querySelector("#run-button"),
  hintButton: document.querySelector("#hint-button"),
  resetButton: document.querySelector("#reset-button")
};

function activeCase() {
  return cases[state.activeIndex];
}

function renderLevelTabs() {
  const tabs = elements.levelTabs.querySelectorAll("[data-level-index]");
  tabs.forEach((tab, index) => {
    const active = index === state.activeIndex;
    tab.classList.toggle("is-active", active);
    tab.classList.toggle("is-solved", state.completed.has(cases[index].id));
    tab.setAttribute("aria-selected", String(active));
    tab.tabIndex = active ? 0 : -1;
  });
  elements.programPanel.setAttribute("aria-labelledby", `level-tab-${state.activeIndex}`);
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

function setViewportState(message, kind) {
  elements.viewportState.lastChild.textContent = message;
  elements.viewportState.className = `viewport-state${kind ? ` is-${kind}` : ""}`;
}

function appendLog(message, type) {
  const entry = document.createElement("div");
  const time = new Date().toLocaleTimeString([], { hour12: false });
  const kind = type || "info";
  entry.className = `log-entry${kind === "success" ? " is-success" : kind === "error" ? " is-error" : kind === "warn" ? " is-warn" : ""}`;
  entry.innerHTML = `<span class="log-time">${time}</span><span class="log-kind">${kind.toUpperCase()}</span>`;
  const content = document.createElement("span");
  content.className = "log-message";
  content.textContent = message;
  entry.append(content);
  elements.systemLog.prepend(entry);
  while (elements.systemLog.children.length > 15) {
    elements.systemLog.lastElementChild.remove();
  }
  elements.logBuffer.textContent = `${String(elements.systemLog.children.length).padStart(2, "0")} / 15`;
}

function renderCase() {
  const item = activeCase();
  state.checks = null;
  elements.caseId.textContent = `L${state.activeIndex + 1}`;
  elements.caseDifficulty.textContent = item.difficulty;
  elements.caseTitle.textContent = item.title;
  elements.caseDescription.textContent = item.description;
  elements.fileName.textContent = item.file;
  elements.editor.value = item.starter;
  elements.coachMessage.textContent = "Read the function carefully. I'll give you a nudge if you need one.";
  elements.hintButton.innerHTML = '<span class="spark-icon" aria-hidden="true">+</span>Request patch hint';
  elements.hintButton.disabled = state.completed.has(item.id);
  elements.runButton.textContent = "";
  elements.runButton.innerHTML = '<span class="play-icon" aria-hidden="true"></span>Run diagnostics<span class="button-shortcut">CTRL + ENTER</span>';
  setFeedback(
    state.completed.has(item.id) ? "Level clear. Re-run diagnostics or select another level." : "Review the routine and run diagnostics when your patch is ready.",
    state.completed.has(item.id) ? "success" : ""
  );
  setViewportState(state.completed.has(item.id) ? "LEVEL PATCH VALIDATED" : "READY FOR PATCH", state.completed.has(item.id) ? "complete" : "");
  updateEditorLines();
  renderTests(null);
  renderLevelTabs();
}

function updateScoreboard() {
  elements.score.textContent = String(state.score).padStart(3, "0");
  elements.progressLabel.textContent = `${state.completed.size} / ${cases.length}`;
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
      renderLevelTabs();
    }
    elements.hintButton.disabled = true;
    setFeedback(isNewSolve ? "All checks passed. Patch accepted. Level clear." : "All checks passed. This level is already clear.", "success");
    elements.coachMessage.textContent = isNewSolve
      ? "Nice work. Interlocks are green. Select the next level when you're ready."
      : "This patch is stable. Select another level whenever you're ready.";
    elements.runButton.innerHTML = '<span class="play-icon" aria-hidden="true"></span>Run diagnostics<span class="button-shortcut">ALL CHECKS GREEN</span>';
    setViewportState("PATCH VALIDATED / BAY-01 CLEAR", "complete");
    appendLog(`L${state.activeIndex + 1} patch validated · all interlocks green`, "success");
    return;
  }

  state.streak = 0;
  updateScoreboard();
  const remaining = item.tests.length - passed;
  setFeedback(`${remaining} check${remaining === 1 ? "" : "s"} still failing. Review the interlocks and patch again.`, "error");
  elements.coachMessage.textContent = "The system log recorded the blocked patch. Check each interlock before retrying.";
  setViewportState("PATCH BLOCKED / CHECK INTERLOCKS", "alert");
  appendLog(`L${state.activeIndex + 1} diagnostics blocked · ${remaining} checks unresolved`, "error");
}

function revealHint() {
  const item = activeCase();
  const used = state.hintsUsed.get(item.id) || 0;
  const hintIndex = Math.min(used, item.hints.length - 1);
  elements.coachMessage.textContent = item.hints[hintIndex];
  state.hintsUsed.set(item.id, used + 1);
  elements.hintButton.innerHTML = `<span class="spark-icon" aria-hidden="true">+</span>${used + 1 >= item.hints.length ? "Show final hint" : `Request patch hint (${used + 1}/${item.hints.length})`}`;
  appendLog(`Patch hint requested for L${state.activeIndex + 1}`, "info");
}

function resetCase() {
  elements.editor.value = activeCase().starter;
  state.checks = null;
  elements.coachMessage.textContent = "Code reset. Take another look and patch the underlying logic.";
  setFeedback("Original code restored. Run diagnostics when you're ready.", "");
  setViewportState("PROGRAM RESET / READY", "");
  updateEditorLines();
  renderTests(null);
  appendLog(`L${state.activeIndex + 1} program restored to baseline`, "warn");
}

elements.levelTabs.addEventListener("click", event => {
  const button = event.target.closest("[data-level-index]");
  if (!button) return;
  state.activeIndex = Number(button.dataset.levelIndex);
  renderCase();
  appendLog(`L${state.activeIndex + 1} program loaded · ${activeCase().file}`, "info");
});

elements.levelTabs.addEventListener("keydown", event => {
  if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
  event.preventDefault();
  const nextIndex = event.key === "Home" ? 0
    : event.key === "End" ? cases.length - 1
      : (state.activeIndex + (event.key === "ArrowRight" ? 1 : -1) + cases.length) % cases.length;
  state.activeIndex = nextIndex;
  renderCase();
  elements.levelTabs.querySelector(`[data-level-index="${nextIndex}"]`).focus();
  appendLog(`L${nextIndex + 1} program loaded · ${activeCase().file}`, "info");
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
appendLog("Console initialized · simulation link active", "success");
appendLog("Safety interlocks online · Bay 01 ready", "info");
appendLog("L1 program loaded · approach.js", "info");
