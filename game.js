"use strict";

const cases = [
  {
    id: "01",
    title: "Beginner corridor",
    file: "corridor.js",
    difficulty: "BEGINNER",
    category: "CORRIDOR NAVIGATION",
    description: "Inspect the route, patch its faulty move, and guide DEBUG BOT around one barrier to the exit dock.",
    starter: `const route = [
  "MOVE EAST",
  "MOVE WEST",
  "MOVE EAST",
  "MOVE EAST",
  "MOVE SOUTH"
];`,
    patchedStarter: `const route = [
  "MOVE EAST",
  "MOVE NORTH",
  "MOVE EAST",
  "MOVE EAST",
  "MOVE SOUTH"
];`,
    hints: [
      "The barrier blocks the straight corridor. Look for a move that takes the bot around it.",
      "The faulty move sends the bot back toward the start instead of around the barrier.",
      "Replace MOVE WEST with MOVE NORTH to reach the exit."
    ],
    tests: [
      { label: "A route is defined", pattern: /const\s+route\s*=\s*\[/ },
      { label: "Route turns around the barrier", pattern: /"MOVE NORTH"/ },
      { label: "Route enters the exit dock", pattern: /"MOVE SOUTH"/ }
    ]
  },
  {
    id: "02",
    title: "Magnetic floor transfer",
    file: "magnetic-route.js",
    difficulty: "MAGNETIC",
    category: "HAZARD NAVIGATION",
    description: "Disable the magnetic floor, patch the faulty turn, and guide DEBUG BOT to the exit with only two run attempts.",
    starter: `const faultyStep = "MOVE NORTH";
const route = [
  "MOVE EAST",
  "MOVE EAST",
  faultyStep,
  "MOVE NORTH",
  "MOVE NORTH"
];`,
    patchedStarter: `const faultyStep = "MOVE EAST";
const route = [
  "MOVE EAST",
  "MOVE EAST",
  faultyStep,
  "MOVE NORTH",
  "MOVE NORTH"
];`,
    hints: [
      "The magnetic field marked M-01 pulls the robot off course. Inspect the turn that points toward it.",
      "The marked instruction sends the robot north onto the magnetic floor. Look for a safe route around it.",
      "Replace MOVE NORTH with MOVE EAST to stay clear and reach the exit."
    ],
    tests: [
      { label: "A five-step route is defined", pattern: /const\s+route\s*=\s*\[/ },
      { label: "Faulty turn is patched to move east", pattern: /const\s+faultyStep\s*=\s*"MOVE EAST"/ },
      { label: "Route uses the marked step", pattern: /faultyStep/ }
    ]
  },
  {
    id: "03",
    title: "Barrier slalom",
    file: "slalom.js",
    difficulty: "SLALOM",
    category: "BOOST / BARRIER NAVIGATION",
    description: "Inspect the launch sequence, patch the overlong boost, and thread the narrow barrier gap to the exit.",
    starter: `const launchStep = "BOOST EAST";
const route = [
  "MOVE EAST",
  launchStep,
  "BOOST EAST",
  "MOVE NORTH",
  "MOVE NORTH"
];`,
    patchedStarter: `const launchStep = "MOVE EAST";
const route = [
  "MOVE EAST",
  launchStep,
  "BOOST EAST",
  "MOVE NORTH",
  "MOVE NORTH"
];`,
    hints: [
      "BOOST EAST travels three cells. Compare the second line's distance with the narrow lane ahead.",
      "The second boost carries DEBUG BOT into barrier B-04 before the planned launch point.",
      "Replace line 2 BOOST EAST with MOVE EAST; keep the later boost."
    ],
    tests: [
      { label: "A five-step slalom route is defined", pattern: /const\s+route\s*=\s*\[/ },
      { label: "Launch step clears the first barrier", pattern: /const\s+launchStep\s*=\s*"MOVE EAST"/ },
      { label: "The route retains its timed boost", pattern: /"BOOST EAST"/ }
    ]
  },
  {
    id: "04",
    title: "Final diagnostics",
    file: "final-diagnostic.js",
    difficulty: "DUAL HAZARD",
    category: "DUAL-HAZARD NAVIGATION",
    description: "Disable the magnetic floor and laser gate, patch the route fault, then safely navigate the final service course.",
    starter: `const serviceRoute = [
  "MOVE NORTH",
  "BOOST EAST",
  "MOVE NORTH",
  "BOOST EAST",
  "MOVE NORTH"
];`,
    patchedStarter: `const serviceRoute = [
  "MOVE NORTH",
  "BOOST EAST",
  "MOVE SOUTH",
  "BOOST EAST",
  "MOVE NORTH"
];`,
    hints: [
      "Two independent interlocks protect this route. Turn off both M-04 and G-04 before running.",
      "Line 3 must reverse direction after the first boost to clear barrier B-04.",
      "Replace line 3 MOVE NORTH with MOVE SOUTH; the magnetic floor and laser gate each have their own switch."
    ],
    tests: [
      { label: "Final service route is defined", pattern: /const\s+serviceRoute\s*=\s*\[/ },
      { label: "Line 3 returns south around the barrier", pattern: /"MOVE SOUTH"/ },
      { label: "Both boost segments are preserved", pattern: /"BOOST EAST"[\s\S]*"BOOST EAST"/ }
    ]
  }
];

const LEVEL_ONE_BAY_LAYOUT = {
  route: [
    { x: 120, y: 264 },
    { x: 168, y: 264 },
    { x: 168, y: 216 },
    { x: 216, y: 216 },
    { x: 264, y: 216 },
    { x: 264, y: 264 }
  ],
  barriers: [{ x: 196, y: 240, width: 40, height: 48, id: "B-01" }],
  hazards: [],
  exit: { x: 240, y: 240, width: 48, height: 48, id: "D-01" }
};

const LEVEL_TWO_BAY_LAYOUT = {
  route: [
    { x: 120, y: 360 },
    { x: 168, y: 360 },
    { x: 216, y: 360 },
    { x: 264, y: 360 },
    { x: 264, y: 312 },
    { x: 264, y: 264 }
  ],
  barriers: [],
  hazards: [{ x: 216, y: 312, radius: 16, id: "M-01", type: "magnetic" }],
  exit: { x: 240, y: 240, width: 48, height: 48, id: "D-02" }
};

const LEVEL_THREE_BAY_LAYOUT = {
  route: [
    { x: 120, y: 360 },
    { x: 168, y: 360 },
    { x: 216, y: 360 },
    { x: 264, y: 360 },
    { x: 312, y: 360 },
    { x: 360, y: 360 },
    { x: 360, y: 312 },
    { x: 360, y: 264 }
  ],
  barriers: [
    { x: 144, y: 288, width: 48, height: 48, id: "B-01" },
    { x: 288, y: 192, width: 48, height: 120, id: "B-02" },
    { x: 384, y: 192, width: 48, height: 120, id: "B-03" },
    { x: 384, y: 336, width: 48, height: 48, id: "B-04" }
  ],
  hazards: [],
  exit: { x: 336, y: 240, width: 48, height: 48, id: "D-03" }
};

const LEVEL_FOUR_BAY_LAYOUT = {
  route: [
    { x: 120, y: 360 },
    { x: 120, y: 312 },
    { x: 168, y: 312 },
    { x: 216, y: 312 },
    { x: 264, y: 312 },
    { x: 264, y: 360 },
    { x: 312, y: 360 },
    { x: 360, y: 360 },
    { x: 408, y: 360 },
    { x: 408, y: 312 }
  ],
  barriers: [
    { x: 144, y: 264, width: 96, height: 24, id: "B-01" },
    { x: 288, y: 240, width: 24, height: 48, id: "B-02" },
    { x: 288, y: 384, width: 144, height: 24, id: "B-03" },
    { x: 240, y: 240, width: 48, height: 48, id: "B-04" },
    { x: 432, y: 240, width: 96, height: 24, id: "B-05" }
  ],
  hazards: [
    { x: 216, y: 312, radius: 16, id: "M-04", type: "magnetic" },
    { x: 352, y: 328, width: 16, height: 64, id: "G-04", type: "laser" }
  ],
  exit: { x: 384, y: 288, width: 48, height: 48, id: "D-04" }
};

const COMMAND_MOVE_DURATION = 260;
const BOOST_MOVE_DURATION = COMMAND_MOVE_DURATION / 2;
const ROUTE_PREVIEW_DURATION = 4800;
const ROBOT_COMMANDS = [
  { name: "MOVE EAST", dx: 1, dy: 0, cells: 1 },
  { name: "MOVE NORTH", dx: 0, dy: -1, cells: 1 },
  { name: "MOVE SOUTH", dx: 0, dy: 1, cells: 1 },
  { name: "BOOST EAST", dx: 1, dy: 0, cells: 3, duration: BOOST_MOVE_DURATION },
  { name: "MOVE WEST", dx: -1, dy: 0, cells: 1 }
];

const INSTRUCTION_PROGRAMS = [
  {
    commands: ["MOVE EAST", "MOVE WEST", "MOVE EAST", "MOVE EAST", "MOVE SOUTH"],
    incorrectIndex: 1,
    correctReplacement: "MOVE NORTH",
    scanHint: "The faulty movement sends DEBUG BOT back toward the start instead of around the corridor barrier."
  },
  {
    commands: ["MOVE EAST", "MOVE EAST", "MOVE NORTH", "MOVE NORTH", "MOVE NORTH"],
    incorrectIndex: 2,
    correctReplacement: "MOVE EAST",
    hazardSwitchUses: 5,
    debugAttempts: 2,
    scanHint: "M-01 lies just above the intended route. Compare the marked move with the direction needed to reach the dock."
  },
  {
    commands: ["MOVE EAST", "BOOST EAST", "BOOST EAST", "MOVE NORTH", "MOVE NORTH"],
    incorrectIndex: 1,
    correctReplacement: "MOVE EAST",
    scanHint: "The extra boost on line 2 overshoots the launch lane. Check the distance before the next boost."
  },
  {
    commands: ["MOVE NORTH", "BOOST EAST", "MOVE NORTH", "BOOST EAST", "MOVE NORTH"],
    incorrectIndex: 2,
    correctReplacement: "MOVE SOUTH",
    scanHint: "Line 3 points back into barrier B-04. The safe route reverses south before the second boost."
  }
];

const GAME_DURATION_SECONDS = 12 * 60;
const PATCH_REWARD_POINTS = 100;
const LEVEL_COMPLETION_POINTS = 200;
const POINTS_PER_REMAINING_SECOND = 1;
const BEST_SCORE_STORAGE_KEY = "g0462-ai-debugger-best-score";
const SOUND_PREFERENCE_STORAGE_KEY = "g0462-ai-debugger-sound-enabled";
const SOUND_EFFECTS = {
  toggle: { frequency: 560, waveform: "sine", duration: 0.07, volume: 0.025 },
  selection: { frequency: 620, waveform: "sine", duration: 0.045, volume: 0.018 },
  scan: { frequency: 740, waveform: "sine", duration: 0.08, volume: 0.025 },
  patch: { frequency: 880, waveform: "triangle", duration: 0.11, volume: 0.03 },
  execute: { frequency: 520, waveform: "sine", duration: 0.07, volume: 0.022 },
  error: { frequency: 260, waveform: "triangle", duration: 0.12, volume: 0.025 },
  collision: { frequency: 190, waveform: "triangle", duration: 0.16, volume: 0.035 }
};

const state = {
  activeIndex: 0,
  completed: new Set(),
  hintsUsed: new Map(),
  score: 0,
  bestScore: 0,
  debugCycles: 0,
  timerRemainingSeconds: GAME_DURATION_SECONDS,
  timerDeadline: null,
  timerInterval: null,
  timerExpired: false,
  gameOver: false,
  gameCompleted: false,
  movementSpeed: 1,
  soundEnabled: false,
  soundUnavailableMessage: "",
  soundAudioWarningShown: false,
  soundPreferenceStorageWarningShown: false,
  audioContext: null,
  timeBonusAwarded: false,
  bestScoreStorageWarningShown: false,
  streak: 0,
  checks: null,
  robotProgress: 0,
  robotMoving: false,
  robotRunStartedAt: null,
  lastCollisionPosition: null,
  lastCollisionProgress: null,
  robotMode: "grid",
  robotPosition: { x: 120, y: 264, angle: 0 },
  currentMove: null,
  executionQueue: [],
  activeInstructionIndex: null,
  remainingCommandSteps: 0,
  scanRunning: false,
  scanTimer: null,
  scanLevelIndex: null,
  scanTargetIndex: null,
  levelPrograms: INSTRUCTION_PROGRAMS.map(program => ({
    initialCommands: [...program.commands],
    incorrectIndex: program.incorrectIndex,
    correctReplacement: program.correctReplacement,
    scanHint: program.scanHint,
    hazardSwitchUsesRemaining: program.hazardSwitchUses === undefined ? null : program.hazardSwitchUses,
    debugAttemptsRemaining: program.debugAttempts === undefined ? null : program.debugAttempts,
    magneticHazardDisabled: false,
    laserGateDisabled: false,
    solved: false,
    pointsAwarded: false,
    completionAwarded: false,
    executionHalted: false,
    scanUsed: false,
    suspectIndex: null,
    lines: program.commands.map((command, index) => ({
      command,
      incorrect: index === program.incorrectIndex,
      selected: false,
      patched: false,
      executed: false,
      running: false,
      blocked: false,
      wrongAttempt: false
    }))
  })),
  instructions: null
};
state.instructions = state.levelPrograms[0].lines;

const BAY_WIDTH = 960;
const BAY_HEIGHT = 540;
const ROBOT_CELL_SIZE = 48;
const ROBOT_RADIUS = 21;
const DEFAULT_BAY_LAYOUT = LEVEL_FOUR_BAY_LAYOUT;

function getBayLayout() {
  if (state.activeIndex === 0) return LEVEL_ONE_BAY_LAYOUT;
  if (state.activeIndex === 1) return LEVEL_TWO_BAY_LAYOUT;
  if (state.activeIndex === 2) return LEVEL_THREE_BAY_LAYOUT;
  return DEFAULT_BAY_LAYOUT;
}

const bayCanvas = document.querySelector("#bay-canvas");
const bayContext = bayCanvas.getContext("2d");

if (!bayContext) {
  throw new Error("Canvas 2D is required for the BAY-01 simulation.");
}

const elements = {
  consoleShell: document.querySelector(".console-shell"),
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
  bestScore: document.querySelector("#best-score-value"),
  levelHud: document.querySelector("#level-value"),
  timer: document.querySelector("#timer-value"),
  timerItem: document.querySelector(".telemetry-timer"),
  legendObjectCount: document.querySelector("#legend-object-count"),
  legendBarrier: document.querySelector("[data-legend-barrier]"),
  legendHazard: document.querySelector("[data-legend-hazard]"),
  legendHazardLabel: document.querySelector("#legend-hazard-label"),
  legendItems: document.querySelector(".object-legend"),
  cycles: document.querySelector("#cycles-value"),
  streak: document.querySelector("#streak-value"),
  progressLabel: document.querySelector("#progress-label"),
  viewportState: document.querySelector("#viewport-state"),
  instructionList: document.querySelector("#instruction-list"),
  instructionCount: document.querySelector("#instruction-count"),
  instructionFeedback: document.querySelector("#instruction-feedback"),
  instructionReplacement: document.querySelector("#instruction-replacement"),
  patchInstructionsButton: document.querySelector("#patch-instructions"),
  executeInstructionsButton: document.querySelector("#execute-instructions"),
  scanButton: document.querySelector("#scan-button"),
  scanStatus: document.querySelector("#scan-status"),
  systemLog: document.querySelector("#system-log"),
  logBuffer: document.querySelector("#log-buffer"),
  runButton: document.querySelector("#run-button"),
  hintButton: document.querySelector("#hint-button"),
  resetButton: document.querySelector("#reset-button"),
  levelResourcePanel: document.querySelector("#level-resource-panel"),
  magneticStatus: document.querySelector("#magnetic-status"),
  switchUses: document.querySelector("#switch-uses-value"),
  attemptsRemaining: document.querySelector("#attempts-remaining-value"),
  magneticSwitch: document.querySelector("#magnetic-switch"),
  levelFourResourcePanel: document.querySelector("#level-four-resource-panel"),
  levelFourMagneticStatus: document.querySelector("#level-four-magnetic-status"),
  laserGateStatus: document.querySelector("#laser-gate-status"),
  levelFourMagneticSwitch: document.querySelector("#level-four-magnetic-switch"),
  laserGateSwitch: document.querySelector("#laser-gate-switch"),
  resultOverlay: document.querySelector("#result-overlay"),
  resultCard: document.querySelector("#result-card"),
  resultEyebrow: document.querySelector("#result-eyebrow"),
  resultTitle: document.querySelector("#result-title"),
  resultScore: document.querySelector("#result-score"),
  resultProgress: document.querySelector("#result-progress"),
  resultLevels: document.querySelector("#result-levels"),
  resultReason: document.querySelector("#result-reason"),
  restartGameButton: document.querySelector("#restart-game"),
  resultMenuButton: document.querySelector("#result-menu"),
  mainMenuOverlay: document.querySelector("#main-menu-overlay"),
  mainMenuBestScore: document.querySelector("#menu-best-score"),
  startGameButton: document.querySelector("#start-game"),
  soundToggle: document.querySelector("#sound-toggle"),
  speedOneButton: document.querySelector("#speed-1x"),
  speedTwoButton: document.querySelector("#speed-2x")
};

function isSessionEnded() {
  return state.timerExpired || state.gameOver || state.gameCompleted;
}

function drawBayLabel(text, x, y, color, size) {
  bayContext.fillStyle = color;
  bayContext.font = `600 ${size || 18}px Consolas, 'Courier New', monospace`;
  bayContext.letterSpacing = "0.5px";
  bayContext.fillText(text, x, y);
}

function getRobotPosition(progress) {
  const route = getBayLayout().route;
  const segmentLengths = route.slice(1).map((point, index) => {
    const start = route[index];
    return Math.hypot(point.x - start.x, point.y - start.y);
  });
  const distance = segmentLengths.reduce((total, length) => total + length, 0) * progress;
  let remaining = distance;

  for (let index = 0; index < segmentLengths.length; index += 1) {
    const start = route[index];
    const end = route[index + 1];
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

  return { ...route[0], angle: 0 };
}

function getCurrentRobotPosition(time) {
  if (state.robotMode === "route") return getRobotPosition(state.robotProgress);
  if (!state.currentMove) return state.robotPosition;
  const progress = Math.min((time - state.currentMove.startTime) / state.currentMove.duration, 1);
  const eased = progress * progress * (3 - 2 * progress);
  return {
    x: state.currentMove.from.x + (state.currentMove.to.x - state.currentMove.from.x) * eased,
    y: state.currentMove.from.y + (state.currentMove.to.y - state.currentMove.from.y) * eased,
    angle: state.currentMove.to.angle
  };
}

function drawBay(time = performance.now()) {
  const context = bayContext;
  const layout = getBayLayout();
  const start = layout.route[0];
  const focusedLevel = state.activeIndex < 4;
  const focus = state.activeIndex === 0
    ? { x: 216, y: 264 }
    : state.activeIndex === 1 ? { x: 216, y: 312 }
      : state.activeIndex === 2 ? { x: 276, y: 300 } : { x: 300, y: 324 };
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const idlePulse = reducedMotion ? 0.5 : (Math.sin(time / 420) + 1) / 2;
  const zoom = state.activeIndex === 2 ? 1.6 : state.activeIndex === 3 ? 1.35 : 2;
  context.clearRect(0, 0, BAY_WIDTH, BAY_HEIGHT);
  context.fillStyle = "#0b151c";
  context.fillRect(0, 0, BAY_WIDTH, BAY_HEIGHT);
  context.save();
  if (focusedLevel) {
    context.translate(BAY_WIDTH / 2 - focus.x * zoom, BAY_HEIGHT / 2 - focus.y * zoom);
    context.scale(zoom, zoom);
  }

  for (let x = 0; x <= BAY_WIDTH; x += 24) {
    const major = x % 48 === 0;
    const section = x % 96 === 0;
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, BAY_HEIGHT);
    context.strokeStyle = section ? "#24434b" : major ? "#1a333b" : "#10232b";
    context.lineWidth = section ? 1.3 : major ? 1 : 0.65;
    context.stroke();
  }
  for (let y = 0; y <= BAY_HEIGHT; y += 24) {
    const major = y % 48 === 0;
    const section = y % 96 === 0;
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(BAY_WIDTH, y);
    context.strokeStyle = section ? "#24434b" : major ? "#1a333b" : "#10232b";
    context.lineWidth = section ? 1.3 : major ? 1 : 0.65;
    context.stroke();
  }

  if (!focusedLevel) {
    context.strokeStyle = "#45636b";
    context.lineWidth = 2;
    context.strokeRect(32, 32, 896, 476);
    context.setLineDash([4, 8]);
    context.strokeStyle = "rgba(109, 149, 157, 0.38)";
    context.lineWidth = 1;
    context.strokeRect(48, 48, 864, 444);
    context.setLineDash([]);
  }

  context.save();
  context.beginPath();
  layout.route.forEach((point, index) => {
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

  context.save();
  context.fillStyle = "rgba(112, 243, 220, 0.68)";
  layout.route.slice(1).forEach(point => {
    context.beginPath();
    context.arc(point.x, point.y, 3.5, 0, Math.PI * 2);
    context.fill();
  });
  context.restore();

  layout.barriers.forEach(barrier => {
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
    drawBayLabel(barrier.id, barrier.x + 3, barrier.y + barrier.height / 2 + 4, "#ffb3b7", 12);
  });

  layout.hazards.forEach(hazard => {
    const program = state.levelPrograms[state.activeIndex];
    if (hazard.type === "magnetic") {
      const disabled = program.magneticHazardDisabled;
      context.save();
      context.strokeStyle = disabled ? "rgba(91, 233, 211, 0.3)" : "rgba(195, 128, 255, 0.58)";
      context.lineWidth = 1.5;
      context.setLineDash(disabled ? [] : [4, 5]);
      if (!disabled) {
        context.beginPath();
        context.arc(hazard.x, hazard.y, hazard.radius + ROBOT_RADIUS, 0, Math.PI * 2);
        context.stroke();
        context.beginPath();
        context.arc(hazard.x, hazard.y, hazard.radius + 9, 0, Math.PI * 2);
        context.stroke();
      }
      context.setLineDash([]);
      context.fillStyle = disabled ? "rgba(49, 226, 193, 0.12)" : "rgba(153, 83, 207, 0.28)";
      context.strokeStyle = disabled ? "#54e3c7" : "#cf9aff";
      context.lineWidth = 2;
      context.shadowColor = disabled ? "#52e2c5" : "#bc73ff";
      context.shadowBlur = disabled ? 8 : 18;
      context.fillRect(hazard.x - 18, hazard.y - 18, 36, 36);
      context.strokeRect(hazard.x - 18, hazard.y - 18, 36, 36);
      context.shadowBlur = 0;
      context.fillStyle = disabled ? "#a9fff0" : "#f0ddff";
      context.font = "700 14px Consolas, 'Courier New', monospace";
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillText(disabled ? "OFF" : "M", hazard.x, hazard.y);
      context.restore();
      drawBayLabel(disabled ? "MAGNETIC FLOOR OFF" : "MAGNETIC FLOOR", hazard.x - 58, hazard.y - 26, disabled ? "#8af2df" : "#e1bdff", 12);
      drawBayLabel(hazard.id, hazard.x + 21, hazard.y + 32, "#d4a7ff", 11);
      return;
    }

    if (hazard.type === "laser") {
      const disabled = program.laserGateDisabled;
      const centerX = hazard.x + hazard.width / 2;
      context.save();
      context.strokeStyle = disabled ? "rgba(91, 233, 211, 0.32)" : "#ff5367";
      context.fillStyle = disabled ? "rgba(91, 233, 211, 0.24)" : "rgba(255, 83, 103, 0.2)";
      context.lineWidth = disabled ? 1 : 2;
      context.shadowColor = disabled ? "#52e2c5" : "#ff5367";
      context.shadowBlur = disabled ? 5 : 18;
      if (disabled) {
        context.setLineDash([3, 5]);
        context.beginPath();
        context.moveTo(centerX, hazard.y);
        context.lineTo(centerX, hazard.y + hazard.height);
        context.stroke();
        context.setLineDash([]);
      } else {
        context.fillRect(centerX - 2, hazard.y, 4, hazard.height);
        context.strokeRect(centerX - 2, hazard.y, 4, hazard.height);
      }
      context.shadowBlur = 0;
      context.fillStyle = disabled ? "#54e3c7" : "#ff9aa3";
      context.fillRect(hazard.x - 4, hazard.y - 4, hazard.width + 8, 8);
      context.fillRect(hazard.x - 4, hazard.y + hazard.height - 4, hazard.width + 8, 8);
      context.restore();
      drawBayLabel(disabled ? "LASER GATE OFF" : "LASER GATE ACTIVE", hazard.x - 30, hazard.y - 14, disabled ? "#8af2df" : "#ffb3b7", 11);
      drawBayLabel(hazard.id, hazard.x + 20, hazard.y + hazard.height + 17, "#ffb3b7", 11);
      return;
    }

    context.save();
    context.strokeStyle = "rgba(255, 120, 129, 0.42)";
    context.lineWidth = 1.5;
    context.setLineDash([4, 4]);
    context.beginPath();
    context.arc(hazard.x, hazard.y, hazard.radius + ROBOT_RADIUS, 0, Math.PI * 2);
    context.stroke();
    context.setLineDash([]);
    context.fillStyle = "rgba(255, 83, 103, 0.24)";
    context.strokeStyle = "#ff7881";
    context.lineWidth = 2;
    context.shadowColor = "#ff5367";
    context.shadowBlur = 13;
    context.beginPath();
    context.arc(hazard.x, hazard.y, hazard.radius, 0, Math.PI * 2);
    context.fill();
    context.stroke();
    context.shadowBlur = 0;
    context.fillStyle = "#ffe1e2";
    context.font = "700 17px Consolas, 'Courier New', monospace";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText("!", hazard.x, hazard.y);
    context.restore();
    drawBayLabel(hazard.id, hazard.x + 20, hazard.y - 17, "#ffb3b7", 12);
  });

  context.save();
  context.shadowColor = "#52e2c5";
  context.shadowBlur = 21;
  context.fillStyle = "rgba(49, 226, 193, 0.1)";
  context.strokeStyle = "#54e3c7";
  context.lineWidth = 2;
  context.fillRect(layout.exit.x, layout.exit.y, layout.exit.width, layout.exit.height);
  context.strokeRect(layout.exit.x, layout.exit.y, layout.exit.width, layout.exit.height);
  context.shadowBlur = 0;
  context.strokeStyle = "rgba(93, 239, 211, 0.65)";
  context.lineWidth = 1;
  const dockInset = Math.min(12, Math.round(Math.min(layout.exit.width, layout.exit.height) * 0.16));
  context.strokeRect(
    layout.exit.x + dockInset,
    layout.exit.y + dockInset,
    layout.exit.width - dockInset * 2,
    layout.exit.height - dockInset * 2
  );
  context.beginPath();
  context.moveTo(layout.exit.x + dockInset * 2, layout.exit.y + dockInset * 2);
  context.lineTo(layout.exit.x + dockInset * 2, layout.exit.y + layout.exit.height - dockInset * 2);
  context.moveTo(layout.exit.x + layout.exit.width - dockInset * 2, layout.exit.y + dockInset * 2);
  context.lineTo(layout.exit.x + layout.exit.width - dockInset * 2, layout.exit.y + layout.exit.height - dockInset * 2);
  context.stroke();
  context.restore();
  drawBayLabel("EXIT DOCK", layout.exit.x + 14, layout.exit.y - 9, "#8af2df");
  drawBayLabel(layout.exit.id, layout.exit.x + layout.exit.width / 2 - 12, layout.exit.y + layout.exit.height / 2 + 4, "#b9fff1");

  context.save();
  context.strokeStyle = "#5be9d3";
  context.lineWidth = 1.7;
  context.shadowColor = "#4be1cc";
  context.shadowBlur = 12;
  context.beginPath();
  context.arc(start.x, start.y, 9, 0, Math.PI * 2);
  context.stroke();
  context.beginPath();
  context.arc(start.x, start.y, 4, 0, Math.PI * 2);
  context.fillStyle = "#7affdf";
  context.fill();
  context.restore();
  drawBayLabel("START / S-01", start.x - 44, start.y + 54, "#78f0d9");

  const robotPosition = getCurrentRobotPosition(time);
  const glow = 12 + idlePulse * 12;
  context.save();
  context.translate(start.x, start.y);
  context.shadowColor = "#4be1cc";
  context.shadowBlur = glow;
  context.globalAlpha = 0.38 + idlePulse * 0.3;
  context.strokeStyle = "#5be9d3";
  context.lineWidth = 1.5;
  context.beginPath();
  context.arc(0, 0, 24 + idlePulse * 4, 0, Math.PI * 2);
  context.stroke();
  context.restore();

  context.save();
  context.translate(robotPosition.x, robotPosition.y);
  context.rotate(robotPosition.angle);
  context.shadowColor = "#64e9f4";
  context.shadowBlur = 17;
  context.fillStyle = "#122c35";
  context.strokeStyle = "#75e9ef";
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(24, 0);
  context.lineTo(8, -17);
  context.lineTo(-15, -14);
  context.lineTo(-21, 0);
  context.lineTo(-15, 14);
  context.lineTo(8, 17);
  context.closePath();
  context.fill();
  context.stroke();
  context.shadowBlur = 0;
  context.strokeStyle = "#b5fff4";
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(11, 0);
  context.lineTo(30, 0);
  context.lineTo(23, -6);
  context.moveTo(30, 0);
  context.lineTo(23, 6);
  context.stroke();
  context.beginPath();
  context.arc(0, 0, 3, 0, Math.PI * 2);
  context.fillStyle = "#8df8ee";
  context.fill();
  context.restore();

  const botLabelX = robotPosition.x > 720 ? robotPosition.x - 135 : robotPosition.x + 28;
  const botLabelY = focusedLevel
    ? state.activeIndex === 0 ? robotPosition.y + 84
      : state.activeIndex === 1 ? robotPosition.y + 4 : robotPosition.y - 72
    : (robotPosition.y < 100 ? robotPosition.y + 38 : robotPosition.y - 23);
  drawBayLabel("DEBUG BOT", botLabelX, botLabelY, "#a4f8f0", 20);

  if (focusedLevel) {
    const levelLabels = ["L1 / BEGINNER CORRIDOR", "L2 / MAGNETIC CORRIDOR", "L3 / BARRIER SLALOM", "L4 / FINAL DIAGNOSTIC"];
    const labelY = state.activeIndex === 1 ? 212 : 164;
    drawBayLabel(levelLabels[state.activeIndex], 120, labelY, "#77939b", 14);
  } else {
    drawBayLabel("BAY 01 / GRID 48", 51, 68, "#77939b");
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
  context.restore();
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
}

function stopBayAnimation() {
  const wasMoving = state.robotMoving;
  state.robotMoving = false;
  state.robotRunStartedAt = null;
  state.lastCollisionProgress = null;
  updateMotionControls();
  if (wasMoving && (state.activeIndex === 1 || state.activeIndex === 3)) updateLevelResources();
}

function animateBayRun() {
  stopInstructionSequence();
  stopBayAnimation();
  playSoundEffect("execute");
  state.robotMode = "route";
  state.robotProgress = 0;
  state.robotMoving = true;
  const previewDuration = ROUTE_PREVIEW_DURATION / state.movementSpeed;
  state.robotRunStartedAt = performance.now()
    - (window.matchMedia("(prefers-reduced-motion: reduce)").matches ? previewDuration : 0);
  state.lastCollisionProgress = 0;
  updateMotionControls();
  if (state.activeIndex === 1 || state.activeIndex === 3) updateLevelResources();
}

function renderBayFrame(time) {
  let routeFinished = false;
  if (state.robotMoving && state.robotRunStartedAt !== null) {
    state.robotProgress = Math.min(
      (time - state.robotRunStartedAt) / (ROUTE_PREVIEW_DURATION / state.movementSpeed),
      1
    );
    routeFinished = state.robotProgress >= 1;
  }

  if (state.robotMoving || state.currentMove) {
    let collision;
    let collisionPosition;
    if (state.robotMode === "route") {
      const previousProgress = state.lastCollisionProgress === null ? 0 : state.lastCollisionProgress;
      collision = findRouteCollision(previousProgress, state.robotProgress);
      collisionPosition = collision ? collision.position : getRobotPosition(state.robotProgress);
      if (!collision) state.lastCollisionProgress = state.robotProgress;
    } else {
      collisionPosition = getCurrentRobotPosition(time);
      const previousPosition = state.lastCollisionPosition || state.robotPosition;
      collision = findCollisionAlongPath(previousPosition, collisionPosition);
      if (!collision) state.lastCollisionPosition = collisionPosition;
    }
    if (collision) stopRobotAtCollision(collision, collisionPosition);
  }

  if (state.robotMoving && routeFinished) stopBayAnimation();
  advanceCommandMotion(time);
  drawBay(time);
  requestAnimationFrame(renderBayFrame);
}

function isRobotOverlappingRectangle(position, rectangle) {
  const nearestX = Math.max(rectangle.x, Math.min(position.x, rectangle.x + rectangle.width));
  const nearestY = Math.max(rectangle.y, Math.min(position.y, rectangle.y + rectangle.height));
  const dx = position.x - nearestX;
  const dy = position.y - nearestY;
  return dx * dx + dy * dy < ROBOT_RADIUS * ROBOT_RADIUS;
}

function findBarrierAtCell(position) {
  return getBayLayout().barriers.find(barrier => isRobotOverlappingRectangle(position, barrier));
}

function isHazardDisabled(hazard, program) {
  if (hazard.type === "magnetic") return program.magneticHazardDisabled;
  if (hazard.type === "laser") return program.laserGateDisabled;
  return false;
}

function setHazardDisabled(hazard, program, disabled) {
  if (hazard.type === "magnetic") {
    program.magneticHazardDisabled = disabled;
    return;
  }
  if (hazard.type === "laser") {
    program.laserGateDisabled = disabled;
    return;
  }
  throw new Error(`Hazard ${hazard.id} does not support a switch.`);
}

function findHazardAtCell(position) {
  const program = state.levelPrograms[state.activeIndex];
  return getBayLayout().hazards.find(hazard => {
    if (isHazardDisabled(hazard, program)) return false;
    if (hazard.type === "laser") return isRobotOverlappingRectangle(position, hazard);
    const dx = position.x - hazard.x;
    const dy = position.y - hazard.y;
    const collisionRadius = ROBOT_RADIUS + hazard.radius;
    return dx * dx + dy * dy < collisionRadius * collisionRadius;
  });
}

function findCollisionAtPosition(position) {
  if (!isRobotCellInBounds(position)) {
    return { type: "boundary", label: "bay boundary", status: "BAY BOUNDARY / SAFETY HOLD" };
  }
  const barrier = findBarrierAtCell(position);
  if (barrier) {
    return {
      type: "barrier",
      label: `barrier ${barrier.id}`,
      status: `BARRIER ${barrier.id} / SAFETY HOLD`
    };
  }
  const hazard = findHazardAtCell(position);
  if (!hazard) return null;
  const hazardName = hazard.type === "magnetic" ? "magnetic floor"
    : hazard.type === "laser" ? "laser gate" : "hazard";
  return {
    type: hazard.type,
    label: `${hazardName} ${hazard.id}`,
    status: `${hazard.type === "magnetic" ? "MAGNETIC FLOOR" : hazard.type === "laser" ? "LASER GATE" : "HAZARD"} ${hazard.id} / SAFETY HOLD`
  };
}

function findCollisionAlongPath(start, end) {
  const distance = Math.hypot(end.x - start.x, end.y - start.y);
  const samples = Math.max(1, Math.ceil(distance / (ROBOT_RADIUS / 3)));
  for (let index = 0; index <= samples; index += 1) {
    const progress = index / samples;
    const position = {
      x: start.x + (end.x - start.x) * progress,
      y: start.y + (end.y - start.y) * progress,
      angle: end.angle
    };
    const collision = findCollisionAtPosition(position);
    if (collision) return { ...collision, position };
  }
  return null;
}

function findRouteCollision(startProgress, endProgress) {
  const route = getBayLayout().route;
  const routeLength = route.slice(1).reduce((total, point, index) => {
    return total + Math.hypot(point.x - route[index].x, point.y - route[index].y);
  }, 0);
  const samples = Math.max(1, Math.ceil(routeLength * Math.abs(endProgress - startProgress) / (ROBOT_RADIUS / 3)));
  for (let index = 0; index <= samples; index += 1) {
    const progress = startProgress + (endProgress - startProgress) * index / samples;
    const position = getRobotPosition(progress);
    const collision = findCollisionAtPosition(position);
    if (collision) return { ...collision, position };
  }
  return null;
}

function stopRobotAtCollision(collision, position) {
  const lineIndex = state.activeInstructionIndex;
  const program = state.levelPrograms[state.activeIndex];
  const angle = state.currentMove ? state.currentMove.to.angle : position.angle;
  state.robotPosition = { x: position.x, y: position.y, angle };
  state.robotMode = "grid";
  state.currentMove = null;
  state.executionQueue = [];
  state.remainingCommandSteps = 0;
  state.lastCollisionPosition = null;
  state.lastCollisionProgress = null;
  stopBayAnimation();

  if (lineIndex !== null) {
    const line = state.instructions[lineIndex];
    line.running = false;
    line.blocked = true;
    state.activeInstructionIndex = null;
    program.executionHalted = true;
    renderInstructions();
    setInstructionFeedback(
      `DEBUG BOT collided with ${collision.label}. Movement stopped immediately; reset the program before retrying.`,
      "error"
    );
  } else {
    setInstructionFeedback(`DEBUG BOT collided with ${collision.label} during the route preview. Movement stopped immediately.`, "error");
    updateTimedControls();
  }

  setViewportState(collision.status, "alert");
  const context = lineIndex === null ? "Diagnostic route preview"
    : `L${state.activeIndex + 1} line ${String(lineIndex + 1).padStart(2, "0")}`;
  appendLog(`${context} stopped · DEBUG BOT collided with ${collision.label} at X ${Math.round(position.x)} Y ${Math.round(position.y)}`, "error");
  playSoundEffect("collision");

  if (lineIndex !== null && state.activeIndex === 1 && program.debugAttemptsRemaining <= 0) {
    showGameOver(`Level 2's debug attempts are exhausted. The final run collided with ${collision.label}.`);
  }
}

function isRobotCellInBounds(position) {
  return position.x >= 32 + ROBOT_RADIUS
    && position.x <= BAY_WIDTH - 32 - ROBOT_RADIUS
    && position.y >= 32 + ROBOT_RADIUS
    && position.y <= BAY_HEIGHT - 32 - ROBOT_RADIUS;
}

function isRobotAtExit() {
  const { exit } = getBayLayout();
  return state.robotPosition.x >= exit.x + ROBOT_RADIUS
    && state.robotPosition.x <= exit.x + exit.width - ROBOT_RADIUS
    && state.robotPosition.y >= exit.y + ROBOT_RADIUS
    && state.robotPosition.y <= exit.y + exit.height - ROBOT_RADIUS;
}

function stopInstructionSequence() {
  cancelInstructionSequence();
  renderInstructions();
}

function cancelInstructionSequence() {
  if (state.activeInstructionIndex !== null) {
    state.instructions[state.activeInstructionIndex].running = false;
  }
  state.activeInstructionIndex = null;
  state.executionQueue = [];
  state.remainingCommandSteps = 0;
  state.currentMove = null;
}

function interruptActiveInstructionRun() {
  if (state.activeInstructionIndex === null) return;
  state.levelPrograms[state.activeIndex].executionHalted = true;
  appendLog(`L${state.activeIndex + 1} execution interrupted by level change · reset before retry`, "warn");
}

function startNextCommandCell(time) {
  const index = state.activeInstructionIndex;
  const command = ROBOT_COMMANDS.find(item => item.name === state.instructions[index].command);
  const destination = {
    x: state.robotPosition.x + command.dx * ROBOT_CELL_SIZE,
    y: state.robotPosition.y + command.dy * ROBOT_CELL_SIZE
  };
  state.lastCollisionPosition = { ...state.robotPosition };
  state.currentMove = {
    from: { ...state.robotPosition },
    to: {
      ...destination,
      angle: Math.atan2(command.dy, command.dx)
    },
    startTime: time,
    duration: (command.duration || COMMAND_MOVE_DURATION) / state.movementSpeed
  };
  updateMotionControls();
}

function startNextInstruction(time) {
  if (state.executionQueue.length === 0) {
    const program = state.levelPrograms[state.activeIndex];
    if (program.solved) {
      if (!isRobotAtExit()) {
        program.executionHalted = true;
        setInstructionFeedback("Sequence finished outside the exit dock. Reset and inspect the route before retrying.", "error");
        setViewportState("EXIT DOCK NOT REACHED / RESET REQUIRED", "alert");
        appendLog(`L${state.activeIndex + 1} execution failed · DEBUG BOT stopped outside the exit dock`, "error");
        renderInstructions();
        if (state.activeIndex === 1 && program.debugAttemptsRemaining <= 0) {
          showGameOver("Level 2's debug attempts are exhausted. The final run ended outside the exit dock.");
        }
        return;
      }
      completeLevel(program);
    } else {
      program.executionHalted = true;
      setInstructionFeedback("Sequence finished, but the marked fault remains. Select it and apply the required patch.", "error");
      setViewportState("SEQUENCE COMPLETE / PATCH REQUIRED", "alert");
      appendLog("Execution failed · marked fault remains unpatched", "error");
      if (state.activeIndex === 1 && program.debugAttemptsRemaining <= 0) {
        showGameOver("Level 2's debug attempts are exhausted. The final run ended with the faulty instruction unpatched.");
      }
    }
    return;
  }

  const index = state.executionQueue.shift();
  const command = ROBOT_COMMANDS.find(item => item.name === state.instructions[index].command);
  state.activeInstructionIndex = index;
  state.remainingCommandSteps = command.cells;
  state.instructions[index].running = true;
  renderInstructions();
  const lineLabel = `Executing line ${String(index + 1).padStart(2, "0")} · ${command.name}`;
  const isBoost = command.name === "BOOST EAST";
  setInstructionFeedback(
    isBoost
      ? `BOOST EAST engaged · 3 cells at command 2x speed · movement setting ${state.movementSpeed}x.`
      : `${lineLabel}.`,
    isBoost ? "success" : ""
  );
  setViewportState(
    isBoost ? "BOOST EAST / 3 CELLS / 2X SPEED" : "INSTRUCTION SEQUENCE RUNNING",
    isBoost ? "complete" : ""
  );
  appendLog(isBoost ? `${lineLabel} · 3 cells at 2x speed` : lineLabel, "info");
  startNextCommandCell(time);
}

function completeLevel(program) {
  if (program.completionAwarded) {
    setInstructionFeedback("All program instructions executed. Completion reward already secured.", "success");
    setViewportState("INSTRUCTION SEQUENCE COMPLETE", "complete");
    return;
  }

  program.completionAwarded = true;
  state.completed.add(activeCase().id);
  awardPoints(LEVEL_COMPLETION_POINTS);
  appendLog(`L${state.activeIndex + 1} completed · +${LEVEL_COMPLETION_POINTS} points`, "success");

  let timeBonus = 0;
  if (state.completed.size === cases.length && !state.timeBonusAwarded) {
    state.timeBonusAwarded = true;
    timeBonus = state.timerRemainingSeconds * POINTS_PER_REMAINING_SECOND;
    awardPoints(timeBonus);
    state.gameCompleted = true;
    if (state.timerInterval !== null) {
      window.clearInterval(state.timerInterval);
      state.timerInterval = null;
    }
    setInstructionFeedback(`All levels clear! +${LEVEL_COMPLETION_POINTS} completion points and +${timeBonus} remaining-time points.`, "success");
    setFeedback("All four levels completed. Your final score is saved as a local best if it is higher.", "success");
    setViewportState("GAME COMPLETE / BAY 01 CLEAR", "complete");
    appendLog(`Game complete · remaining-time bonus +${timeBonus} points`, "success");
  } else {
    setInstructionFeedback(`Level L${state.activeIndex + 1} complete. +${LEVEL_COMPLETION_POINTS} completion points.`, "success");
    setViewportState("LEVEL COMPLETE / BAY 01 CLEAR", "complete");
  }

  updateScoreboard();
  renderLevelTabs();
  updateTimedControls();
  appendLog("Instruction sequence complete · Bay 01 clear", "success");
  if (state.gameCompleted) {
    showSessionResult("complete", `All four levels cleared. Remaining-time bonus: +${timeBonus} points.`);
  }
}

function finishCurrentCommandCell(time) {
  state.robotPosition = { ...state.currentMove.to };
  state.currentMove = null;
  state.remainingCommandSteps -= 1;

  if (state.remainingCommandSteps > 0) {
    startNextCommandCell(time);
    return;
  }

  const index = state.activeInstructionIndex;
  const command = ROBOT_COMMANDS.find(item => item.name === state.instructions[index].command);
  state.instructions[index].running = false;
  state.instructions[index].executed = true;
  state.activeInstructionIndex = null;
  renderInstructions();
  appendLog(`Line ${String(index + 1).padStart(2, "0")} executed · ${command.name}`, "success");
  startNextInstruction(time);
}

function advanceCommandMotion(time) {
  if (state.currentMove && time - state.currentMove.startTime >= state.currentMove.duration) {
    finishCurrentCommandCell(time);
  }
}

function patchSelectedInstructions() {
  if (isSessionEnded()) {
    setInstructionFeedback("Game session ended. Use Restart game to begin a new run.", "error");
    return;
  }
  const selectedIndex = state.instructions.findIndex(line => line.selected);
  if (selectedIndex < 0) {
    setInstructionFeedback("Select the faulty instruction line first.", "error");
    return;
  }
  const program = state.levelPrograms[state.activeIndex];
  if (program.solved) {
    setInstructionFeedback("This level is already patched. No additional points awarded.", "success");
    return;
  }
  const line = state.instructions[selectedIndex];
  const replacement = elements.instructionReplacement.value;
  if (!replacement) {
    setInstructionFeedback("Choose a replacement command before applying the patch.", "error");
    return;
  }
  startGameTimer();
  if (selectedIndex !== program.incorrectIndex) {
    line.wrongAttempt = true;
    renderInstructions();
    setInstructionFeedback("Patch rejected: this line is already correct. No points awarded.", "error");
    appendLog(`Unrelated patch rejected · L${state.activeIndex + 1} line ${selectedIndex + 1}`, "error");
    playSoundEffect("error");
    return;
  }
  if (replacement !== program.correctReplacement) {
    line.wrongAttempt = true;
    renderInstructions();
    setInstructionFeedback(`Patch rejected: ${replacement} is not the required command. No points awarded.`, "error");
    appendLog(`Incorrect replacement rejected · L${state.activeIndex + 1} line ${selectedIndex + 1}`, "error");
    playSoundEffect("error");
    return;
  }

  line.command = replacement;
  line.incorrect = false;
  line.selected = false;
  line.patched = true;
  line.executed = false;
  line.blocked = false;
  line.wrongAttempt = false;
  state.instructions.forEach(instruction => {
    instruction.executed = false;
    instruction.running = false;
    instruction.blocked = false;
    instruction.wrongAttempt = false;
    instruction.selected = false;
  });
  program.solved = true;
  program.executionHalted = false;
  stopBayAnimation();
  state.robotMode = "grid";
  state.robotPosition = { ...getBayLayout().route[0], angle: 0 };
  state.robotProgress = 0;
  if (!program.pointsAwarded) {
    program.pointsAwarded = true;
    awardPoints(PATCH_REWARD_POINTS);
  }
  if (elements.editor.value === activeCase().starter && activeCase().patchedStarter) {
    elements.editor.value = activeCase().patchedStarter;
    updateEditorLines();
    renderTests(null);
  }
  elements.instructionReplacement.value = "";
  renderInstructions();
  updateScoreboard();
  renderLevelTabs();
  updateTimedControls();
  setInstructionFeedback(
    state.activeIndex === 3
      ? getLevelFourReadinessMessage(program)
      : `Correct replacement accepted. +${PATCH_REWARD_POINTS} points. Run the program to execute the patched sequence.`,
    state.activeIndex === 3 && !isLevelFourReady(program) ? "" : "success"
  );
  setViewportState(
    state.activeIndex === 3
      ? isLevelFourReady(program) ? "PATCH ACCEPTED / HAZARDS OFF / READY" : "PATCH ACCEPTED / HAZARDS ACTIVE"
      : "PATCH ACCEPTED / PROGRAM READY",
    state.activeIndex === 3 && !isLevelFourReady(program) ? "alert" : "complete"
  );
  appendLog(`L${state.activeIndex + 1} line ${selectedIndex + 1} patched correctly · +${PATCH_REWARD_POINTS} points`, "success");
  playSoundEffect("patch");
}

function executePatchedInstructions() {
  if (state.activeInstructionIndex !== null) return;
  const program = state.levelPrograms[state.activeIndex];
  if (isSessionEnded()) return;
  if (program.executionHalted) {
    setInstructionFeedback("Execution stopped. Reset the program or patch the fault before retrying.", "error");
    return;
  }
  const queue = state.instructions.map((line, index) => line.executed ? -1 : index).filter(index => index >= 0);
  if (queue.length === 0) {
    setInstructionFeedback("This sequence has already executed. Reset to run it again.", "success");
    return;
  }
  if (state.activeIndex === 3 && !areLevelFourHazardsOff(program)) {
    setInstructionFeedback("Run blocked: switch off both magnetic floor M-04 and laser gate G-04 first.", "error");
    setViewportState("DUAL HAZARD INTERLOCK / RUN LOCKED", "alert");
    appendLog("Program run blocked · magnetic floor M-04 and laser gate G-04 must both be off", "warn");
    return;
  }
  if (state.activeIndex === 3 && !program.solved) {
    setInstructionFeedback("Run blocked: patch faulty instruction line 3 to MOVE SOUTH first.", "error");
    setViewportState("FAULTY INSTRUCTION / RUN LOCKED", "alert");
    appendLog("Program run blocked · Level 4 faulty instruction remains unpatched", "warn");
    return;
  }
  if (state.activeIndex === 1 && !program.magneticHazardDisabled) {
    setInstructionFeedback("Run blocked: magnetic floor M-01 is active. Disable the hazard first; no attempt was used.", "error");
    setViewportState("MAGNETIC FLOOR ACTIVE / RUN LOCKED", "alert");
    appendLog("Program run blocked · magnetic floor M-01 active · no attempt used", "warn");
    return;
  }
  if (state.activeIndex === 1 && program.debugAttemptsRemaining <= 0) {
    showGameOver("Level 2's debug attempts are exhausted. No further program runs are available.");
    return;
  }

  startGameTimer();
  if (state.activeIndex === 1) {
    program.debugAttemptsRemaining -= 1;
    updateLevelResources();
  }
  state.debugCycles += 1;
  updateScoreboard();
  stopBayAnimation();
  state.robotMode = "grid";
  state.robotPosition = { ...getBayLayout().route[0], angle: 0 };
  state.robotProgress = 0;
  state.lastCollisionPosition = null;
  state.lastCollisionProgress = null;
  state.instructions.forEach(line => {
    line.selected = false;
    line.wrongAttempt = false;
  });
  elements.instructionReplacement.value = "";
  state.executionQueue = queue;
  setInstructionFeedback(`Running ${queue.length} instruction line${queue.length === 1 ? "" : "s"} in order.`, "");
  setViewportState("INSTRUCTION SEQUENCE RUNNING", "");
  appendLog(`L${state.activeIndex + 1} debug cycle ${state.debugCycles} started`, "info");
  playSoundEffect("execute");
  startNextInstruction(performance.now());
}

const bayResizeObserver = new ResizeObserver(resizeBayCanvas);
bayResizeObserver.observe(bayCanvas);
window.addEventListener("resize", resizeBayCanvas);
requestAnimationFrame(renderBayFrame);
resizeBayCanvas();

function activeCase() {
  return cases[state.activeIndex];
}

function getScanFeedback(program) {
  return `Scan result: line ${program.suspectIndex + 1} is suspected. ${program.scanHint}`;
}

function updateScanControls() {
  const program = state.levelPrograms[state.activeIndex];
  const busy = state.activeInstructionIndex !== null || state.scanRunning || isSessionEnded();
  elements.scanButton.disabled = program.solved || program.scanUsed || busy;
  elements.scanButton.classList.toggle("is-used", program.scanUsed);
  elements.scanStatus.textContent = program.scanUsed ? "USED" : program.solved ? "CLEARED" : "READY";
}

function cancelBugScan() {
  if (!state.scanRunning) return;
  window.clearTimeout(state.scanTimer);
  const levelIndex = state.scanLevelIndex;
  const program = state.levelPrograms[levelIndex];
  program.suspectIndex = state.scanTargetIndex;
  state.scanRunning = false;
  state.scanTimer = null;
  state.scanLevelIndex = null;
  state.scanTargetIndex = null;
  elements.instructionList.querySelectorAll(".is-scanning").forEach(line => line.classList.remove("is-scanning"));
  if (state.activeIndex === levelIndex) renderInstructions();
  setInstructionFeedback(getScanFeedback(program), "scan");
  appendLog(`Bug scan interrupted · L${levelIndex + 1} result retained`, "warn");
  updateScanControls();
  updateInstructionControls();
}

function scanForBug() {
  const levelIndex = state.activeIndex;
  const program = state.levelPrograms[levelIndex];
  if (program.scanUsed || program.solved || state.activeInstructionIndex !== null || state.scanRunning || isSessionEnded()) return;

  startGameTimer();
  program.scanUsed = true;
  state.scanRunning = true;
  state.scanLevelIndex = levelIndex;
  state.scanTargetIndex = program.incorrectIndex;
  renderInstructions();
  setInstructionFeedback("Scanning instruction lines for an anomaly...", "");
  appendLog(`Bug scan started · L${levelIndex + 1}`, "info");
  playSoundEffect("scan");

  const lines = elements.instructionList.querySelectorAll("[data-command-index]");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let index = 0;
  const advanceScan = () => {
    lines.forEach(line => line.classList.remove("is-scanning"));
    if (index >= lines.length) {
      program.suspectIndex = state.scanTargetIndex;
      state.scanRunning = false;
      state.scanTimer = null;
      state.scanLevelIndex = null;
      state.scanTargetIndex = null;
      renderInstructions();
      setInstructionFeedback(getScanFeedback(program), "scan");
      appendLog(`Suspected bug identified · L${levelIndex + 1} line ${program.suspectIndex + 1}`, "warn");
      return;
    }
    lines[index].classList.add("is-scanning");
    index += 1;
    state.scanTimer = window.setTimeout(advanceScan, reducedMotion ? 0 : 130);
  };
  advanceScan();
}

function setInstructionFeedback(message, kind) {
  elements.instructionFeedback.textContent = message;
  elements.instructionFeedback.className = `instruction-feedback${kind ? ` is-${kind}` : ""}`;
}

function areLevelFourHazardsOff(program) {
  return program.magneticHazardDisabled && program.laserGateDisabled;
}

function isLevelFourReady(program) {
  return program.solved && areLevelFourHazardsOff(program);
}

function getLevelFourReadinessMessage(program) {
  const requirements = [];
  if (!program.magneticHazardDisabled) requirements.push("switch off magnetic floor M-04");
  if (!program.laserGateDisabled) requirements.push("switch off laser gate G-04");
  if (!program.solved) requirements.push("patch line 3 to MOVE SOUTH");
  return requirements.length
    ? `Before running: ${requirements.join(", ")}.`
    : "Both hazards are off and the route fault is patched. Run the complete program.";
}

function updateInstructionControls() {
  const selected = state.instructions.filter(line => line.selected).length;
  const executed = state.instructions.filter(line => line.executed).length;
  const program = state.levelPrograms[state.activeIndex];
  const busy = state.activeInstructionIndex !== null || state.scanRunning || isSessionEnded();
  const levelTwo = state.activeIndex === 1;
  const levelTwoProgram = state.levelPrograms[1];
  const levelFour = state.activeIndex === 3;
  const levelFourReady = isLevelFourReady(state.levelPrograms[3]);
  const hazardsSafe = getBayLayout().hazards.every(hazard => isHazardDisabled(hazard, program));
  elements.instructionCount.textContent = `${selected} / 5 SELECTED · ${executed} EXECUTED`;
  elements.instructionReplacement.disabled = selected !== 1 || program.solved || busy;
  elements.patchInstructionsButton.disabled = selected !== 1 || !elements.instructionReplacement.value || program.solved || busy;
  elements.executeInstructionsButton.disabled = program.executionHalted
    || executed === state.instructions.length
    || busy
    || !hazardsSafe
    || (levelTwo && levelTwoProgram.debugAttemptsRemaining <= 0)
    || (levelFour && !levelFourReady);
}

function updateLevelResources() {
  const program = state.levelPrograms[1];
  const active = state.activeIndex === 1;
  elements.levelResourcePanel.hidden = !active;
  if (active) {
    const switchBusy = state.activeInstructionIndex !== null
      || state.robotMoving
      || state.scanRunning
      || isSessionEnded();
    elements.switchUses.textContent = String(program.hazardSwitchUsesRemaining);
    elements.attemptsRemaining.textContent = String(program.debugAttemptsRemaining);
    elements.magneticStatus.textContent = program.magneticHazardDisabled
      ? program.debugAttemptsRemaining > 0
        ? "MAGNETIC FLOOR DISABLED · SAFE TO RUN"
        : "MAGNETIC FLOOR DISABLED · NO RUNS LEFT"
      : "MAGNETIC FLOOR ACTIVE · RUNS LOCKED";
    elements.magneticStatus.classList.toggle("is-safe", program.magneticHazardDisabled);
    elements.magneticSwitch.setAttribute("aria-pressed", String(program.magneticHazardDisabled));
    elements.magneticSwitch.disabled = program.hazardSwitchUsesRemaining <= 0 || switchBusy;
    elements.magneticSwitch.textContent = program.hazardSwitchUsesRemaining <= 0
      ? "Switch charges depleted"
      : program.magneticHazardDisabled ? "Enable magnetic floor" : "Disable magnetic floor";
  }

  const levelFourProgram = state.levelPrograms[3];
  const levelFourActive = state.activeIndex === 3;
  elements.levelFourResourcePanel.hidden = !levelFourActive;
  if (!levelFourActive) return;

  const levelFourSwitchBusy = state.activeInstructionIndex !== null
    || state.robotMoving
    || state.scanRunning
    || isSessionEnded();
  elements.levelFourMagneticStatus.textContent = `M-04 MAGNETIC FLOOR · ${levelFourProgram.magneticHazardDisabled ? "OFF" : "ACTIVE"}`;
  elements.levelFourMagneticStatus.classList.toggle("is-safe", levelFourProgram.magneticHazardDisabled);
  elements.laserGateStatus.textContent = `G-04 LASER GATE · ${levelFourProgram.laserGateDisabled ? "OFF" : "ACTIVE"}`;
  elements.laserGateStatus.classList.toggle("is-safe", levelFourProgram.laserGateDisabled);
  elements.levelFourMagneticSwitch.setAttribute("aria-pressed", String(levelFourProgram.magneticHazardDisabled));
  elements.levelFourMagneticSwitch.disabled = levelFourSwitchBusy;
  elements.levelFourMagneticSwitch.textContent = levelFourProgram.magneticHazardDisabled
    ? "Enable M-04 floor" : "Disable M-04 floor";
  elements.laserGateSwitch.setAttribute("aria-pressed", String(levelFourProgram.laserGateDisabled));
  elements.laserGateSwitch.disabled = levelFourSwitchBusy;
  elements.laserGateSwitch.textContent = levelFourProgram.laserGateDisabled
    ? "Enable G-04 laser" : "Disable G-04 laser";
}

function toggleHazardSwitch(levelIndex, hazardType) {
  if (state.activeIndex !== levelIndex || isSessionEnded()) return;
  const program = state.levelPrograms[levelIndex];
  const hazard = getBayLayout().hazards.find(item => item.type === hazardType);
  if (!hazard) throw new Error(`Level ${levelIndex + 1} has no ${hazardType} hazard to switch.`);
  const usesLimitedSwitch = levelIndex === 1 && hazardType === "magnetic";
  if (usesLimitedSwitch && program.hazardSwitchUsesRemaining <= 0) {
    setInstructionFeedback("No magnetic-floor switch uses remain.", "error");
    return;
  }
  if (state.activeInstructionIndex !== null || state.robotMoving || state.scanRunning) return;

  startGameTimer();
  if (usesLimitedSwitch) program.hazardSwitchUsesRemaining -= 1;
  const disabled = !isHazardDisabled(hazard, program);
  setHazardDisabled(hazard, program, disabled);
  drawBay();
  renderInstructions();
  updateTimedControls();

  if (levelIndex === 1) {
    setInstructionFeedback(
      disabled
        ? `Magnetic floor disabled. ${program.debugAttemptsRemaining} debug attempt${program.debugAttemptsRemaining === 1 ? "" : "s"} remain.`
        : `Magnetic floor active. Disable it before running; ${program.debugAttemptsRemaining} debug attempt${program.debugAttemptsRemaining === 1 ? "" : "s"} remain.`,
      disabled ? "success" : "error"
    );
    setViewportState(
      disabled ? "MAGNETIC FLOOR DISABLED / SAFE TO RUN" : "MAGNETIC FLOOR ACTIVE / RUNS LOCKED",
      disabled ? "complete" : "alert"
    );
  } else {
    const ready = isLevelFourReady(program);
    const hazardsOff = areLevelFourHazardsOff(program);
    setInstructionFeedback(getLevelFourReadinessMessage(program), ready ? "success" : "");
    setViewportState(
      ready ? "ALL INTERLOCKS CLEAR / SAFE TO RUN"
        : hazardsOff ? "HAZARDS OFF / ROUTE PATCH REQUIRED" : "DUAL HAZARD INTERLOCK / RUN LOCKED",
      ready || hazardsOff ? "complete" : "alert"
    );
  }

  const hazardName = hazardType === "magnetic" ? `Magnetic floor ${hazard.id}` : `Laser gate ${hazard.id}`;
  appendLog(
    `${hazardName} ${disabled ? "disabled" : "enabled"}${usesLimitedSwitch ? ` · ${program.hazardSwitchUsesRemaining} switch uses remain` : ""}`,
    disabled ? "success" : "warn"
  );
}

function toggleMagneticHazard() {
  toggleHazardSwitch(1, "magnetic");
}

function toggleLevelFourMagneticHazard() {
  toggleHazardSwitch(3, "magnetic");
}

function toggleLaserGate() {
  toggleHazardSwitch(3, "laser");
}

function renderInstructions() {
  const program = state.levelPrograms[state.activeIndex];
  elements.instructionList.innerHTML = state.instructions.map((line, index) => {
    const status = line.running ? "EXECUTING"
      : line.wrongAttempt ? "ERROR"
      : line.blocked ? "BLOCKED"
        : line.selected ? "SELECTED"
          : program.suspectIndex === index && !program.solved ? "SUSPECT"
            : line.incorrect ? line.executed ? "FAULT/RAN" : "FAULT"
            : line.executed ? "EXECUTED"
              : line.patched ? "PATCHED" : "VALID";
    const classes = [
      "instruction-line",
      line.incorrect && "is-fault",
      !line.incorrect && "is-correct",
      line.selected && "is-selected",
      line.patched && "is-patched",
      line.running && "is-running",
      program.suspectIndex === index && !program.solved && "is-suspected",
      line.executed && "is-executed",
      line.blocked && "is-blocked",
      line.wrongAttempt && "is-error"
    ].filter(Boolean).join(" ");
    const canSelectExecutedFault = line.incorrect && !program.solved;
    const commandDescription = line.command === "BOOST EAST" ? "BOOST EAST, three cells at twice speed" : line.command;
    return `<button class="${classes}" type="button" data-command-index="${index}" aria-pressed="${line.selected}" aria-label="Instruction ${index + 1}: ${commandDescription}, ${status}"${program.solved || state.scanRunning || isSessionEnded() || (line.executed && !canSelectExecutedFault) || line.running ? " disabled" : ""}>
      <span class="instruction-number">${String(index + 1).padStart(2, "0")}</span>
      <span class="instruction-command-wrap">
        <code class="instruction-command">${line.command}</code>
        ${line.command === "BOOST EAST" ? '<span class="boost-speed-label">3 CELLS · 2X</span>' : ""}
      </span>
      <span class="instruction-state">${status}</span>
    </button>`;
  }).join("");
  updateInstructionControls();
  updateScanControls();
  updateLevelResources();
  updateMotionControls();
}

function resetInstructionProgram() {
  const program = state.levelPrograms[state.activeIndex];
  program.executionHalted = false;
  program.lines = program.initialCommands.map((command, index) => ({
    command: program.solved && index === program.incorrectIndex ? program.correctReplacement : command,
    incorrect: !program.solved && index === program.incorrectIndex,
    selected: false,
    patched: program.solved && index === program.incorrectIndex,
    executed: false,
    running: false,
    blocked: false,
    wrongAttempt: false
  }));
  state.instructions = program.lines;
  state.executionQueue = [];
  state.activeInstructionIndex = null;
  state.remainingCommandSteps = 0;
  state.currentMove = null;
  elements.instructionReplacement.value = "";
  renderInstructions();
  setInstructionFeedback(
    program.solved ? "Correct patch preserved. Sequence reset; points cannot be earned twice for this level."
      : program.scanUsed ? getScanFeedback(program)
        : "Select the faulty line, choose its correct replacement, and apply the patch.",
    program.solved ? "success" : program.scanUsed ? "scan" : ""
  );
}

function renderLevelTabs() {
  const tabs = elements.levelTabs.querySelectorAll("[data-level-index]");
  tabs.forEach((tab, index) => {
    const active = index === state.activeIndex;
    const locked = isLevelLocked(index);
    const sessionStopped = isSessionEnded();
    tab.classList.toggle("is-active", active);
    tab.classList.toggle("is-solved", state.completed.has(cases[index].id));
    tab.classList.toggle("is-locked", locked);
    tab.setAttribute("aria-selected", String(active));
    tab.setAttribute("aria-disabled", String(locked || sessionStopped));
    tab.disabled = locked || sessionStopped;
    tab.title = locked ? "Complete Level 3 with a correct patch and safe exit to unlock Level 4."
      : sessionStopped ? "The game session has ended." : "";
    if (index === 3) tab.querySelector("small").textContent = locked ? "LOCKED" : cases[index].difficulty;
    tab.tabIndex = active && !sessionStopped ? 0 : -1;
  });
  elements.programPanel.setAttribute("aria-labelledby", `level-tab-${state.activeIndex}`);
}

function isLevelLocked(index) {
  return index === 3 && !state.completed.has(cases[2].id);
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

function handleEditorInput() {
  updateEditorLines();
  state.checks = null;
  renderTests(null);
  updateDiagnosticsButton(false);
  setFeedback("Source changed. Run diagnostics again to check the edited code.", "");
  elements.coachMessage.textContent = "Source diagnostics run locally and do not change the instruction program.";
}

function setFeedback(message, kind) {
  elements.feedback.textContent = message;
  elements.feedback.className = `feedback${kind ? ` is-${kind}` : ""}`;
}

function updateDiagnosticsButton(passed) {
  const shortcut = passed ? "ALL CHECKS GREEN" : "CTRL + ENTER";
  elements.runButton.innerHTML = `<span class="play-icon" aria-hidden="true"></span>Run diagnostics<span class="button-shortcut">${shortcut}</span>`;
}

function setViewportState(message, kind) {
  elements.viewportState.lastChild.textContent = message;
  elements.viewportState.className = `viewport-state${kind ? ` is-${kind}` : ""}`;
}

function appendLog(message, type) {
  const entry = document.createElement("div");
  const time = new Date().toLocaleTimeString([], { hour12: false });
  const kind = type || "info";
  entry.className = `log-entry${kind === "success" ? " is-success" : kind === "error" ? " is-error" : kind === "warn" ? " is-warn" : kind === "info" ? " is-info" : ""}`;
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
  const program = state.levelPrograms[state.activeIndex];
  const sequenceComplete = program.lines.every(line => line.executed);
  cancelInstructionSequence();
  stopBayAnimation();
  state.robotMode = "grid";
  state.robotPosition = { ...getBayLayout().route[0], angle: 0 };
  state.robotProgress = 0;
  state.lastCollisionPosition = null;
  state.lastCollisionProgress = null;
  state.instructions = program.lines;
  elements.instructionReplacement.value = "";
  renderInstructions();
  drawBay();
  state.checks = null;
  elements.caseId.textContent = `L${state.activeIndex + 1}`;
  elements.caseDifficulty.textContent = item.difficulty;
  elements.caseTitle.textContent = item.title;
  elements.caseDescription.textContent = item.description;
  elements.fileName.textContent = item.file;
  elements.editor.value = program.solved ? item.patchedStarter || item.starter : item.starter;
  const layout = getBayLayout();
  const hasMagneticHazard = layout.hazards.some(hazard => hazard.type === "magnetic");
  const hasLaserHazard = layout.hazards.some(hazard => hazard.type === "laser");
  elements.legendBarrier.hidden = layout.barriers.length === 0;
  elements.legendHazard.hidden = layout.hazards.length === 0;
  elements.legendHazardLabel.textContent = hasMagneticHazard && hasLaserHazard
    ? "Magnetic + laser hazards"
    : hasMagneticHazard ? "Magnetic floor" : hasLaserHazard ? "Laser gate" : "Hazard";
  elements.legendObjectCount.textContent = `${elements.legendItems.querySelectorAll(".legend-item:not([hidden])").length} OBJECTS`;
  const objects = [
    ...layout.barriers.map(barrier => `barrier ${barrier.id}`),
    ...layout.hazards.map(hazard => hazard.type === "magnetic" ? `magnetic floor ${hazard.id}`
      : hazard.type === "laser" ? `laser gate ${hazard.id}` : `hazard ${hazard.id}`),
    "exit dock"
  ];
  bayCanvas.setAttribute("aria-label", `Top-down robot test bay with a cyan DEBUG BOT, grid-cell route, ${objects.join(", ")}.`);
  elements.coachMessage.textContent = state.activeIndex === 3
    ? "Disable both hazard interlocks and patch line 3 before running the final route."
    : "Inspect the program and workcell, then patch the marked fault.";
  elements.hintButton.innerHTML = '<span class="spark-icon" aria-hidden="true">+</span>Request patch hint';
  elements.hintButton.disabled = program.solved;
  elements.runButton.textContent = "";
  updateDiagnosticsButton(false);
  setFeedback(
    program.solved ? "Level clear. The correct instruction patch is locked in." : "Review the routine, then replace the marked faulty instruction.",
    program.solved ? "success" : ""
  );
  setInstructionFeedback(
    program.executionHalted ? "Execution stopped. Reset the program or patch the fault before retrying."
      : sequenceComplete && !program.solved ? "Sequence finished, but the marked fault remains. Select it and apply the required patch."
        : sequenceComplete ? "All program instructions executed."
          : state.activeIndex === 3 ? getLevelFourReadinessMessage(program)
            : program.solved ? "Correct replacement accepted. Run the program to execute the patched sequence."
            : program.scanUsed ? getScanFeedback(program)
            : "Select the faulty line, choose its correct replacement, and apply the patch.",
    program.executionHalted || (sequenceComplete && !program.solved) ? "error"
      : state.activeIndex === 3 && !isLevelFourReady(program) ? "error"
        : program.solved || sequenceComplete ? "success"
        : program.scanUsed ? "scan" : ""
  );
  setViewportState(
    state.activeIndex === 3 && program.executionHalted ? "EXECUTION HALTED / RESET REQUIRED"
      : state.activeIndex === 3 && !areLevelFourHazardsOff(program) ? "DUAL HAZARD INTERLOCK / RUN LOCKED"
        : state.activeIndex === 3 && !program.solved ? "HAZARDS OFF / PATCH REQUIRED"
          : state.activeIndex === 3 && isLevelFourReady(program) ? "LEVEL 4 SAFE TO RUN"
      : state.activeIndex === 1 && !program.magneticHazardDisabled ? "MAGNETIC FLOOR ACTIVE / RUNS LOCKED"
      : program.executionHalted ? "EXECUTION HALTED / RESET REQUIRED"
      : sequenceComplete && !program.solved ? "SEQUENCE COMPLETE / PATCH REQUIRED"
        : program.solved ? "LEVEL PATCH VALIDATED" : "FAULTY INSTRUCTION / PATCH REQUIRED",
    (state.activeIndex === 3 && !isLevelFourReady(program))
      || (state.activeIndex === 1 && !program.magneticHazardDisabled)
      || program.executionHalted
      || (sequenceComplete && !program.solved)
      ? "alert" : program.solved || sequenceComplete ? "complete" : "alert"
  );
  updateEditorLines();
  renderTests(null);
  renderLevelTabs();
  updateScoreboard();
  updateTimedControls();
}

function updateScoreboard() {
  elements.score.textContent = String(state.score).padStart(3, "0");
  elements.bestScore.textContent = String(state.bestScore).padStart(3, "0");
  elements.levelHud.textContent = `L${state.activeIndex + 1}`;
  elements.cycles.textContent = String(state.debugCycles);
  elements.progressLabel.textContent = `${state.completed.size} / ${cases.length}`;
  const minutes = Math.floor(state.timerRemainingSeconds / 60);
  const seconds = state.timerRemainingSeconds % 60;
  elements.timer.textContent = `${minutes}:${String(seconds).padStart(2, "0")}`;
  elements.timerItem.classList.toggle("is-urgent", state.timerRemainingSeconds <= 60);
}

function reportBestScoreStorageError(action, error) {
  if (state.bestScoreStorageWarningShown) return;
  state.bestScoreStorageWarningShown = true;
  const details = error instanceof Error ? error.message : String(error);
  appendLog(`Local best score ${action} failed · ${details}`, "error");
}

function loadBestScore() {
  try {
    const storedScore = window.localStorage.getItem(BEST_SCORE_STORAGE_KEY);
    if (storedScore === null) return 0;
    const score = Number(storedScore);
    if (!Number.isSafeInteger(score) || score < 0) {
      appendLog("Stored best score is invalid; starting at 000.", "warn");
      return 0;
    }
    return score;
  } catch (error) {
    reportBestScoreStorageError("load", error);
    return 0;
  }
}

function saveBestScore() {
  try {
    window.localStorage.setItem(BEST_SCORE_STORAGE_KEY, String(state.bestScore));
  } catch (error) {
    reportBestScoreStorageError("save", error);
  }
}

function reportSoundPreferenceStorageError(action, error) {
  if (state.soundPreferenceStorageWarningShown) return;
  state.soundPreferenceStorageWarningShown = true;
  const details = error instanceof Error ? error.message : String(error);
  appendLog(`Local sound preference ${action} failed · ${details}`, "warn");
}

function loadSoundPreference() {
  try {
    const storedPreference = window.localStorage.getItem(SOUND_PREFERENCE_STORAGE_KEY);
    if (storedPreference === null || storedPreference === "false") return false;
    if (storedPreference === "true") return true;
    appendLog("Stored sound preference is invalid; sound effects are OFF.", "warn");
    return false;
  } catch (error) {
    reportSoundPreferenceStorageError("load", error);
    return false;
  }
}

function saveSoundPreference() {
  try {
    window.localStorage.setItem(SOUND_PREFERENCE_STORAGE_KEY, String(state.soundEnabled));
  } catch (error) {
    reportSoundPreferenceStorageError("save", error);
  }
}

function getAudioContextConstructor() {
  return window.AudioContext || window.webkitAudioContext;
}

function updateSoundControls() {
  elements.soundToggle.textContent = `SOUND ${state.soundEnabled ? "ON" : "OFF"}`;
  elements.soundToggle.setAttribute("aria-pressed", String(state.soundEnabled));
  elements.soundToggle.setAttribute("aria-label", `Sound effects ${state.soundEnabled ? "on" : "off"}`);
  elements.soundToggle.title = state.soundUnavailableMessage
    ? `Sound unavailable: ${state.soundUnavailableMessage}`
    : state.soundEnabled ? "Turn off optional sound effects" : "Turn on optional sound effects";
}

function updateMotionControls() {
  const moving = state.robotMoving || state.currentMove !== null;
  elements.speedOneButton.setAttribute("aria-pressed", String(state.movementSpeed === 1));
  elements.speedTwoButton.setAttribute("aria-pressed", String(state.movementSpeed === 2));
  elements.speedOneButton.disabled = moving || isSessionEnded();
  elements.speedTwoButton.disabled = moving || isSessionEnded();
  elements.speedOneButton.title = "Set robot movement animation to 1x";
  elements.speedTwoButton.title = "Set robot movement animation to 2x";
}

function setMovementSpeed(speed) {
  if (state.movementSpeed === speed || isSessionEnded()) return;
  state.movementSpeed = speed;
  updateMotionControls();
  appendLog(`Robot movement animation speed set to ${speed}x`, "info");
}

function reportAudioUnavailable(error) {
  const details = error instanceof Error ? error.message : String(error);
  state.soundEnabled = false;
  state.soundUnavailableMessage = details;
  updateSoundControls();
  saveSoundPreference();
  if (state.soundAudioWarningShown) return;
  state.soundAudioWarningShown = true;
  appendLog(`Sound effects unavailable · switched OFF · ${details}`, "warn");
}

function playSoundTone(context, effectName) {
  const effect = SOUND_EFFECTS[effectName];
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const startTime = context.currentTime;
  const endTime = startTime + effect.duration;
  oscillator.type = effect.waveform;
  oscillator.frequency.setValueAtTime(effect.frequency, startTime);
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(effect.volume, startTime + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, endTime);
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start(startTime);
  oscillator.stop(endTime);
}

function playSoundEffect(effectName) {
  if (!state.soundEnabled) return;
  const AudioContextConstructor = getAudioContextConstructor();
  if (!AudioContextConstructor) {
    reportAudioUnavailable(new Error("Web Audio API is unavailable in this browser."));
    return;
  }

  try {
    if (!state.audioContext) state.audioContext = new AudioContextConstructor();
    const context = state.audioContext;
    if (context.state === "running") {
      playSoundTone(context, effectName);
      return;
    }
    context.resume()
      .then(() => {
        if (state.soundEnabled) playSoundTone(context, effectName);
      })
      .catch(reportAudioUnavailable);
  } catch (error) {
    reportAudioUnavailable(error);
  }
}

function awardPoints(points) {
  state.score += points;
  if (state.score > state.bestScore) {
    state.bestScore = state.score;
    saveBestScore();
  }
  updateScoreboard();
}

function updateTimedControls() {
  const stopped = isSessionEnded();
  const program = state.levelPrograms[state.activeIndex];
  const hazardsSafe = getBayLayout().hazards.every(hazard => isHazardDisabled(hazard, program));
  elements.runButton.disabled = stopped || !hazardsSafe || (state.activeIndex === 3 && !program.solved);
  elements.hintButton.disabled = stopped || program.solved;
  elements.resetButton.disabled = stopped;
  elements.editor.disabled = stopped;
  updateInstructionControls();
  updateScanControls();
  updateLevelResources();
  updateMotionControls();
}

function updateGameTimer() {
  if (state.timerDeadline === null || isSessionEnded()) return;
  state.timerRemainingSeconds = Math.max(0, Math.ceil((state.timerDeadline - Date.now()) / 1000));
  updateScoreboard();
  if (state.timerRemainingSeconds === 0) expireGameTimer();
}

function startGameTimer() {
  if (state.timerDeadline !== null || isSessionEnded()) return;
  state.timerDeadline = Date.now() + GAME_DURATION_SECONDS * 1000;
  updateGameTimer();
  state.timerInterval = window.setInterval(updateGameTimer, 1000);
  appendLog("12-minute game timer started", "info");
}

function showSessionResult(result, reason) {
  const completedLevels = cases
    .flatMap((item, index) => state.completed.has(item.id) ? [`L${index + 1}`] : [])
    .join(" · ");
  const missionComplete = result === "complete";
  elements.resultCard.classList.toggle("is-complete", missionComplete);
  elements.resultEyebrow.textContent = missionComplete
    ? "MISSION RESULT / ALL LEVELS CLEAR"
    : "SESSION TERMINATED / SAFETY LOCK";
  elements.resultTitle.textContent = missionComplete ? "MISSION COMPLETE" : "GAME OVER";
  elements.resultScore.textContent = String(state.score).padStart(3, "0");
  elements.resultProgress.textContent = `${state.completed.size} / ${cases.length}`;
  elements.resultLevels.textContent = completedLevels || "None";
  elements.resultReason.textContent = reason;
  elements.consoleShell.inert = true;
  elements.resultOverlay.hidden = false;
  elements.restartGameButton.focus();
}

function openMainMenu() {
  const menuUrl = new URL(window.location.href);
  menuUrl.searchParams.set("menu", "1");
  window.location.replace(menuUrl.href);
}

function startNewGame() {
  const gameUrl = new URL(window.location.href);
  gameUrl.searchParams.delete("menu");
  window.location.replace(gameUrl.href);
}

function showGameOver(reason) {
  if (state.gameOver || state.gameCompleted) return;
  state.gameOver = true;
  if (state.timerInterval !== null) {
    window.clearInterval(state.timerInterval);
    state.timerInterval = null;
  }
  state.robotPosition = { ...getCurrentRobotPosition(performance.now()) };
  state.robotMode = "grid";
  stopBayAnimation();
  if (state.scanRunning) cancelBugScan();
  stopInstructionSequence();
  drawBay();
  setInstructionFeedback(`GAME OVER · ${reason}`, "error");
  setFeedback(`Game over. ${reason} Your best score remains saved locally.`, "error");
  elements.coachMessage.textContent = "Restart the game to begin a new timed session. Best score is preserved locally.";
  setViewportState("GAME OVER / SESSION ENDED", "alert");
  updateScoreboard();
  updateTimedControls();
  renderLevelTabs();
  appendLog(`GAME OVER · ${reason}`, "error");
  showSessionResult("failure", reason);
}

function expireGameTimer() {
  if (state.timerExpired || state.gameOver || state.gameCompleted) return;
  state.timerExpired = true;
  state.timerRemainingSeconds = 0;
  showGameOver("The 12-minute timer expired.");
}

function runDiagnostics() {
  if (isSessionEnded()) return;
  if (state.scanRunning) {
    setFeedback("Wait for the bug scan to finish before running diagnostics.", "error");
    return;
  }
  if (state.activeInstructionIndex !== null) {
    setFeedback("Wait for the instruction sequence to finish before running diagnostics.", "error");
    return;
  }
  const program = state.levelPrograms[state.activeIndex];
  const activeHazards = getBayLayout().hazards.filter(hazard => !isHazardDisabled(hazard, program));
  if (activeHazards.length > 0) {
    const names = activeHazards.map(hazard => hazard.type === "magnetic" ? `magnetic floor ${hazard.id}`
      : hazard.type === "laser" ? `laser gate ${hazard.id}` : `hazard ${hazard.id}`);
    const message = `Diagnostics blocked: disable ${names.join(" and ")} before running.`;
    setFeedback(message, "error");
    setInstructionFeedback(message, "error");
    setViewportState(
      state.activeIndex === 3 ? "DUAL HAZARD INTERLOCK / RUN LOCKED" : "MAGNETIC FLOOR ACTIVE / RUNS LOCKED",
      "alert"
    );
    appendLog(`Diagnostics blocked · active ${names.join(", ")}`, "warn");
    return;
  }
  if (state.activeIndex === 3 && !isLevelFourReady(program)) {
    const message = getLevelFourReadinessMessage(program);
    setFeedback(message, "error");
    setInstructionFeedback(message, "error");
    setViewportState(
      areLevelFourHazardsOff(program) ? "HAZARDS OFF / PATCH REQUIRED" : "DUAL HAZARD INTERLOCK / RUN LOCKED",
      "alert"
    );
    appendLog("Diagnostics blocked · Level 4 hazards and route patch are not ready", "warn");
    return;
  }
  const item = activeCase();
  const results = item.tests.map(test => test.pattern.test(elements.editor.value));
  state.checks = results;
  renderTests(results);

  const passed = results.filter(Boolean).length;
  if (passed === item.tests.length) {
    const levelSolved = state.levelPrograms[state.activeIndex].solved;
    setFeedback(
      levelSolved ? "Source diagnostics passed. The instruction patch is accepted." : "Source diagnostics passed. Replace the marked faulty instruction to clear this level.",
      "success"
    );
    elements.coachMessage.textContent = levelSolved
      ? "All source checks are green. The corrected instruction sequence is ready to run."
      : "Source checks are separate from the instruction patch. Correct the marked command to earn level points.";
    updateDiagnosticsButton(true);
    setViewportState(levelSolved ? "DIAGNOSTICS PASS / PATCH ACCEPTED" : "DIAGNOSTICS PASS / PATCH REQUIRED", "complete");
    appendLog(`L${state.activeIndex + 1} source diagnostics passed`, "success");
    animateBayRun();
    return;
  }

  if (state.robotMode === "route") {
    state.robotPosition = getRobotPosition(state.robotProgress);
    state.robotMode = "grid";
    stopBayAnimation();
  }
  drawBay();
  state.streak = 0;
  updateScoreboard();
  const remaining = item.tests.length - passed;
  updateDiagnosticsButton(false);
  setFeedback(`${remaining} check${remaining === 1 ? "" : "s"} still failing. Review the interlocks and patch again.`, "error");
  elements.coachMessage.textContent = "The system log recorded the blocked patch. Check each interlock before retrying.";
  setViewportState("PATCH BLOCKED / CHECK INTERLOCKS", "alert");
  appendLog(`L${state.activeIndex + 1} diagnostics blocked · ${remaining} checks unresolved`, "error");
}

function revealHint() {
  if (isSessionEnded()) return;
  startGameTimer();
  const item = activeCase();
  const used = state.hintsUsed.get(item.id) || 0;
  const hintIndex = Math.min(used, item.hints.length - 1);
  elements.coachMessage.textContent = item.hints[hintIndex];
  state.hintsUsed.set(item.id, used + 1);
  elements.hintButton.innerHTML = `<span class="spark-icon" aria-hidden="true">+</span>${used + 1 >= item.hints.length ? "Show final hint" : `Request patch hint (${used + 1}/${item.hints.length})`}`;
  appendLog(`Patch hint requested for L${state.activeIndex + 1}`, "info");
}

function resetCase() {
  if (isSessionEnded()) return;
  cancelBugScan();
  stopBayAnimation();
  state.robotMode = "grid";
  state.robotPosition = { ...getBayLayout().route[0], angle: 0 };
  state.robotProgress = 0;
  state.lastCollisionPosition = null;
  state.lastCollisionProgress = null;
  const program = state.levelPrograms[state.activeIndex];
  if (state.activeIndex === 1) {
    program.magneticHazardDisabled = false;
    program.hazardSwitchUsesRemaining = INSTRUCTION_PROGRAMS[1].hazardSwitchUses;
  } else if (state.activeIndex === 3) {
    program.magneticHazardDisabled = false;
    program.laserGateDisabled = false;
  }
  resetInstructionProgram();
  drawBay();
  const item = activeCase();
  elements.editor.value = program.solved ? item.patchedStarter || item.starter : item.starter;
  state.checks = null;
  elements.coachMessage.textContent = program.solved
    ? state.activeIndex === 1
      ? "Level reset. The accepted patch remains; M-01 is active, switch charges are restored, and remaining run attempts are preserved."
      : state.activeIndex === 3
        ? "Level reset. The accepted patch remains; M-04 and G-04 are active again."
        : "Accepted patch preserved. DEBUG BOT is back at the start; repeat runs cannot duplicate rewards."
    : state.activeIndex === 1
      ? "Level reset. M-01 is active, switch uses are restored, and remaining run attempts are preserved."
      : state.activeIndex === 3
        ? "Level reset. M-04 and G-04 are active again. Patch line 3 before running."
        : "Code reset. Take another look and patch the underlying logic.";
  updateDiagnosticsButton(false);
  setFeedback(
    program.solved
      ? state.activeIndex === 1
        ? "Accepted patch preserved. M-01 is active again; switch charges are restored."
        : state.activeIndex === 3
          ? "Accepted patch preserved. Both hazards are active again; switch them off before running."
          : "Accepted patch preserved. Run diagnostics when you are ready."
      : state.activeIndex === 1 || state.activeIndex === 3
        ? "Hazards restored to their active states. Check each switch before running."
        : "Original code restored. Run diagnostics when you're ready.",
    ""
  );
  setViewportState(
    state.activeIndex === 1 ? "MAGNETIC FLOOR ACTIVE / RUNS LOCKED"
      : state.activeIndex === 3 ? "DUAL HAZARD INTERLOCK / RUN LOCKED"
        : "PROGRAM RESET / READY",
    state.activeIndex === 1 || state.activeIndex === 3 ? "alert" : ""
  );
  updateEditorLines();
  renderTests(null);
  updateTimedControls();
  appendLog(`L${state.activeIndex + 1} program restored to baseline`, "warn");
}

elements.levelTabs.addEventListener("click", event => {
  if (isSessionEnded()) return;
  const button = event.target.closest("[data-level-index]");
  if (!button || button.disabled) return;
  cancelBugScan();
  interruptActiveInstructionRun();
  state.activeIndex = Number(button.dataset.levelIndex);
  renderCase();
  appendLog(`L${state.activeIndex + 1} program loaded · ${activeCase().file}`, "info");
});

elements.levelTabs.addEventListener("keydown", event => {
  if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
  if (isSessionEnded()) return;
  event.preventDefault();
  const nextIndex = event.key === "Home" ? 0
    : event.key === "End" ? cases.length - 1
      : (state.activeIndex + (event.key === "ArrowRight" ? 1 : -1) + cases.length) % cases.length;
  if (isLevelLocked(nextIndex)) {
    setInstructionFeedback("Level 4 is locked. Patch the Level 3 fault and reach its exit to unlock it.", "error");
    return;
  }
  cancelBugScan();
  interruptActiveInstructionRun();
  state.activeIndex = nextIndex;
  renderCase();
  elements.levelTabs.querySelector(`[data-level-index="${nextIndex}"]`).focus();
  appendLog(`L${nextIndex + 1} program loaded · ${activeCase().file}`, "info");
});

elements.editor.addEventListener("input", handleEditorInput);
elements.runButton.addEventListener("click", runDiagnostics);
elements.hintButton.addEventListener("click", revealHint);
elements.scanButton.addEventListener("click", scanForBug);
elements.resetButton.addEventListener("click", resetCase);
elements.patchInstructionsButton.addEventListener("click", patchSelectedInstructions);
elements.executeInstructionsButton.addEventListener("click", executePatchedInstructions);
elements.magneticSwitch.addEventListener("click", toggleMagneticHazard);
elements.levelFourMagneticSwitch.addEventListener("click", toggleLevelFourMagneticHazard);
elements.laserGateSwitch.addEventListener("click", toggleLaserGate);
elements.restartGameButton.addEventListener("click", startNewGame);
elements.resultMenuButton.addEventListener("click", openMainMenu);
elements.startGameButton.addEventListener("click", startNewGame);
elements.soundToggle.addEventListener("click", () => {
  state.soundEnabled = !state.soundEnabled;
  state.soundUnavailableMessage = "";
  updateSoundControls();
  saveSoundPreference();
  appendLog(`Sound effects switched ${state.soundEnabled ? "ON" : "OFF"}`, "info");
  if (state.soundEnabled) playSoundEffect("toggle");
});
elements.speedOneButton.addEventListener("click", () => setMovementSpeed(1));
elements.speedTwoButton.addEventListener("click", () => setMovementSpeed(2));

elements.instructionList.addEventListener("click", event => {
  const button = event.target.closest("[data-command-index]");
  if (!button) return;
  const index = Number(button.dataset.commandIndex);
  const line = state.instructions[index];
  const program = state.levelPrograms[state.activeIndex];
  if (!line || program.solved || isSessionEnded() || state.scanRunning || (line.executed && !line.incorrect) || line.running) return;
  startGameTimer();
  const selecting = !line.selected;
  state.instructions.forEach(instruction => {
    instruction.selected = false;
    instruction.wrongAttempt = false;
  });
  line.selected = selecting;
  line.blocked = false;
  elements.instructionReplacement.value = "";
  renderInstructions();
  setInstructionFeedback(
    line.selected ? `Line ${index + 1} selected. Choose a replacement command.` : "No instruction line selected.",
    ""
  );
  appendLog(
    line.selected
      ? `L${state.activeIndex + 1} instruction line ${index + 1} selected · ${line.command}`
      : `L${state.activeIndex + 1} instruction line ${index + 1} deselected`,
    "info"
  );
  if (line.selected) playSoundEffect("selection");
});

elements.instructionReplacement.addEventListener("change", updateInstructionControls);

document.addEventListener("keydown", event => {
  if (event.key.toLowerCase() !== "h" || event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
  const target = event.target;
  if (target instanceof HTMLElement && (target.isContentEditable || target.closest("input, textarea, select, [contenteditable='true']"))) return;
  if (elements.scanButton.disabled) return;
  event.preventDefault();
  scanForBug();
});

document.addEventListener("keydown", event => {
  if (event.key.toLowerCase() !== "r" || event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
  const target = event.target;
  if (target instanceof HTMLElement && (target.isContentEditable || target.closest("input, textarea, select, [contenteditable='true']"))) return;
  if (elements.executeInstructionsButton.disabled) return;
  event.preventDefault();
  executePatchedInstructions();
});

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

state.bestScore = loadBestScore();
state.soundEnabled = loadSoundPreference();
if (state.soundEnabled && !getAudioContextConstructor()) {
  reportAudioUnavailable(new Error("Web Audio API is unavailable in this browser."));
} else {
  updateSoundControls();
}
updateMotionControls();
updateScoreboard();
renderCase();
appendLog("Console initialized · simulation link active", "success");
appendLog("Safety interlocks online · Bay 01 ready", "info");
appendLog(`L1 program loaded · ${cases[0].file}`, "info");
if (new URLSearchParams(window.location.search).get("menu") === "1") {
  elements.mainMenuBestScore.textContent = String(state.bestScore).padStart(3, "0");
  elements.consoleShell.inert = true;
  elements.mainMenuOverlay.hidden = false;
  elements.startGameButton.focus();
}
