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
  checks: null,
  robotProgress: 0,
  robotAnimationFrame: null
};

const BAY_WIDTH = 960;
const BAY_HEIGHT = 540;
const BAY_ROUTE = [
  { x: 112, y: 286 },
  { x: 225, y: 286 },
  { x: 225, y: 86 },
  { x: 720, y: 86 },
  { x: 720, y: 342 },
  { x: 805, y: 342 },
  { x: 860, y: 286 }
];
const BAY_BARRIERS = [
  { x: 286, y: 116, width: 46, height: 230, id: "B-01" },
  { x: 390, y: 196, width: 190, height: 44, id: "B-02" },
  { x: 647, y: 157, width: 44, height: 144, id: "B-03" },
  { x: 525, y: 386, width: 170, height: 42, id: "B-04" }
];
const bayCanvas = document.querySelector("#bay-canvas");
const bayContext = bayCanvas.getContext("2d");

if (!bayContext) {
  throw new Error("Canvas 2D is required for the BAY-01 simulation.");
}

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

function drawBayLabel(text, x, y, color) {
  bayContext.fillStyle = color;
  bayContext.font = "600 12px Consolas, 'Courier New', monospace";
  bayContext.letterSpacing = "1px";
  bayContext.fillText(text, x, y);
}

function getRobotPosition(progress) {
  const segmentLengths = BAY_ROUTE.slice(1).map((point, index) => {
    const start = BAY_ROUTE[index];
    return Math.hypot(point.x - start.x, point.y - start.y);
  });
  const distance = segmentLengths.reduce((total, length) => total + length, 0) * progress;
  let remaining = distance;

  for (let index = 0; index < segmentLengths.length; index += 1) {
    const start = BAY_ROUTE[index];
    const end = BAY_ROUTE[index + 1];
    const length = segmentLengths[index];
    if (remaining <= length || index === segmentLengths.length - 1) {
      const fraction = length === 0 ? 0 : Math.min(remaining / length, 1);
      return {
        x: start.x + (end.x - start.x) * fraction,
        y: start.y + (end.y - start.y) * fraction,
        angle: Math.atan2(end.y - start.y, end.x - start.x)
      };
    }
    remaining -= length;
  }

  return { ...BAY_ROUTE[0], angle: 0 };
}

function drawBay() {
  const context = bayContext;
  context.clearRect(0, 0, BAY_WIDTH, BAY_HEIGHT);
  context.fillStyle = "#0b151c";
  context.fillRect(0, 0, BAY_WIDTH, BAY_HEIGHT);

  for (let x = 0; x <= BAY_WIDTH; x += 24) {
    const major = x % 96 === 0;
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, BAY_HEIGHT);
    context.strokeStyle = major ? "#1c3740" : "#12262e";
    context.lineWidth = major ? 1.2 : 0.7;
    context.stroke();
  }
  for (let y = 0; y <= BAY_HEIGHT; y += 24) {
    const major = y % 96 === 0;
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(BAY_WIDTH, y);
    context.strokeStyle = major ? "#1c3740" : "#12262e";
    context.lineWidth = major ? 1.2 : 0.7;
    context.stroke();
  }

  context.strokeStyle = "#45636b";
  context.lineWidth = 2;
  context.strokeRect(32, 32, 896, 476);
  context.setLineDash([4, 8]);
  context.strokeStyle = "rgba(109, 149, 157, 0.38)";
  context.lineWidth = 1;
  context.strokeRect(48, 48, 864, 444);
  context.setLineDash([]);

  context.save();
  context.beginPath();
  BAY_ROUTE.forEach((point, index) => {
    if (index === 0) context.moveTo(point.x, point.y);
    else context.lineTo(point.x, point.y);
  });
  context.strokeStyle = "rgba(75, 225, 204, 0.22)";
  context.lineWidth = 13;
  context.shadowColor = "#4be1cc";
  context.shadowBlur = 17;
  context.stroke();
  context.strokeStyle = "#58dfcd";
  context.lineWidth = 2;
  context.setLineDash([10, 9]);
  context.shadowBlur = 4;
  context.stroke();
  context.restore();

  BAY_BARRIERS.forEach(barrier => {
    context.save();
    context.fillStyle = "rgba(255, 94, 111, 0.16)";
    context.strokeStyle = "#ff7881";
    context.lineWidth = 2;
    context.shadowColor = "#ff5367";
    context.shadowBlur = 13;
    context.fillRect(barrier.x, barrier.y, barrier.width, barrier.height);
    context.strokeRect(barrier.x, barrier.y, barrier.width, barrier.height);
    context.shadowBlur = 0;
    context.beginPath();
    context.rect(barrier.x, barrier.y, barrier.width, barrier.height);
    context.clip();
    context.strokeStyle = "rgba(255, 142, 150, 0.34)";
    context.lineWidth = 2;
    for (let offset = -barrier.height; offset < barrier.width; offset += 16) {
      context.beginPath();
      context.moveTo(barrier.x + offset, barrier.y + barrier.height);
      context.lineTo(barrier.x + offset + barrier.height, barrier.y);
      context.stroke();
    }
    context.restore();
    drawBayLabel(barrier.id, barrier.x + 5, barrier.y + barrier.height / 2 + 4, "#ffb3b7");
  });

  context.save();
  context.shadowColor = "#52e2c5";
  context.shadowBlur = 21;
  context.fillStyle = "rgba(49, 226, 193, 0.1)";
  context.strokeStyle = "#54e3c7";
  context.lineWidth = 2;
  context.fillRect(812, 230, 96, 112);
  context.strokeRect(812, 230, 96, 112);
  context.shadowBlur = 0;
  context.strokeStyle = "rgba(93, 239, 211, 0.65)";
  context.lineWidth = 1;
  context.strokeRect(824, 242, 72, 88);
  context.beginPath();
  context.moveTo(836, 254);
  context.lineTo(836, 318);
  context.moveTo(884, 254);
  context.lineTo(884, 318);
  context.stroke();
  context.restore();
  drawBayLabel("EXIT DOCK", 830, 222, "#8af2df");
  drawBayLabel("D-01", 846, 293, "#b9fff1");

  const robotPosition = getRobotPosition(state.robotProgress);
  context.save();
  context.translate(112, 286);
  context.shadowColor = "#4be1cc";
  context.shadowBlur = 24;
  context.strokeStyle = "#5be9d3";
  context.lineWidth = 2;
  context.beginPath();
  context.arc(0, 0, 25, 0, Math.PI * 2);
  context.stroke();
  context.beginPath();
  context.arc(0, 0, 17, 0, Math.PI * 2);
  context.fillStyle = "rgba(71, 225, 203, 0.13)";
  context.fill();
  context.restore();

  context.save();
  context.translate(robotPosition.x, robotPosition.y);
  context.rotate(robotPosition.angle);
  context.shadowColor = "#64e9f4";
  context.shadowBlur = 17;
  context.fillStyle = "#122c35";
  context.strokeStyle = "#75e9ef";
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(18, 0);
  context.lineTo(7, -12);
  context.lineTo(-11, -10);
  context.lineTo(-15, 0);
  context.lineTo(-11, 10);
  context.lineTo(7, 12);
  context.closePath();
  context.fill();
  context.stroke();
  context.shadowBlur = 0;
  context.beginPath();
  context.arc(0, 0, 3, 0, Math.PI * 2);
  context.fillStyle = "#8df8ee";
  context.fill();
  context.restore();

  context.save();
  context.strokeStyle = "#5be9d3";
  context.lineWidth = 2;
  context.shadowColor = "#4be1cc";
  context.shadowBlur = 12;
  context.beginPath();
  context.arc(112, 286, 12, 0, Math.PI * 2);
  context.stroke();
  context.beginPath();
  context.arc(112, 286, 4, 0, Math.PI * 2);
  context.fillStyle = "#7affdf";
  context.fill();
  context.restore();
  drawBayLabel("START", 80, 333, "#78f0d9");
  drawBayLabel("S-01", 89, 351, "#5baea5");

  drawBayLabel("BAY 01 / GRID 24", 51, 68, "#77939b");
  drawBayLabel("N", 892, 72, "#88a6ac");
  context.strokeStyle = "#88a6ac";
  context.beginPath();
  context.moveTo(899, 88);
  context.lineTo(899, 66);
  context.lineTo(895, 74);
  context.moveTo(899, 66);
  context.lineTo(903, 74);
  context.stroke();
}

function resizeBayCanvas() {
  const bounds = bayCanvas.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return;
  const pixelRatio = window.devicePixelRatio || 1;
  const pixelWidth = Math.round(bounds.width * pixelRatio);
  const pixelHeight = Math.round(bounds.height * pixelRatio);
  if (bayCanvas.width !== pixelWidth || bayCanvas.height !== pixelHeight) {
    bayCanvas.width = pixelWidth;
    bayCanvas.height = pixelHeight;
  }
  bayContext.setTransform(
    (pixelWidth / bounds.width) * (bounds.width / BAY_WIDTH),
    0,
    0,
    (pixelHeight / bounds.height) * (bounds.height / BAY_HEIGHT),
    0,
    0
  );
  drawBay();
}

function stopBayAnimation() {
  if (state.robotAnimationFrame !== null) {
    cancelAnimationFrame(state.robotAnimationFrame);
    state.robotAnimationFrame = null;
  }
}

function animateBayRun() {
  stopBayAnimation();
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    state.robotProgress = 1;
    drawBay();
    return;
  }
  state.robotProgress = 0;
  const startTime = performance.now();
  function step(time) {
    state.robotProgress = Math.min((time - startTime) / 2200, 1);
    drawBay();
    if (state.robotProgress < 1) {
      state.robotAnimationFrame = requestAnimationFrame(step);
    } else {
      state.robotAnimationFrame = null;
    }
  }
  state.robotAnimationFrame = requestAnimationFrame(step);
}

const bayResizeObserver = new ResizeObserver(resizeBayCanvas);
bayResizeObserver.observe(bayCanvas);
window.addEventListener("resize", resizeBayCanvas);
resizeBayCanvas();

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
  stopBayAnimation();
  state.robotProgress = state.completed.has(item.id) ? 1 : 0;
  drawBay();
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
    animateBayRun();
    return;
  }

  stopBayAnimation();
  state.robotProgress = 0;
  drawBay();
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
  stopBayAnimation();
  state.robotProgress = 0;
  drawBay();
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
