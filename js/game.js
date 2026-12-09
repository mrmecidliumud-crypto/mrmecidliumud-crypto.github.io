const storageKey = "umud-mark43-story-v2";
const levelNames = ["Briefing", "Shaki & FHN", "Tech Lab & Startups", "Grandmaster Finale"];
const levelPages = ["index.html", "about.html", "projects.html", "resume.html"];
const codeSamples = [
  "const prototype = 'Zero';",
  "function learn(idea) { return idea + tests; }",
  "const beacon = signal => signal.light();",
  "const loyaltyPoints = orders * 10;",
  "class LineFollower extends Robot { run() {} }",
  "const nextMove = 'build something useful';",
  "git commit -m 'small steps, real progress';",
  "const nation = createStrategyGame(resources);"
];

const pageLevel = Math.max(1, Math.min(4, Number(document.body.dataset.level) || 1));
const shellSlot = document.querySelector("#persistent-game-shell");

shellSlot.innerHTML = `
  <div class="mark43-shell">
    <div class="mark43-hud" role="region" aria-label="MARK 43 story HUD">
      <a class="mark43-brand" href="index.html">MARK 43<span>STORY SYSTEM</span></a>
      <div class="hud-power-widget">
        <div class="hud-widget-label"><span>Suit Power</span><strong id="mark43-power-label">0%</strong></div>
        <div class="hud-power-bar" id="mark43-power-meter" role="progressbar" aria-label="Suit Power" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-valuetext="0 percent"><span id="mark43-power-fill"></span></div>
      </div>
      <div class="hud-counter hud-counter-xp"><span>XP</span><strong id="mark43-xp">0</strong></div>
      <div class="hud-counter hud-counter-missions"><span>Missions</span><strong id="mark43-missions">0 / 4</strong></div>
      <div class="hud-counter hud-counter-current"><span>Current</span><strong id="mark43-current-level">LEVEL 01</strong></div>
      <button class="hud-sound-toggle" id="mark43-sound-toggle" type="button" aria-pressed="false">Unmute Audio</button>
      <p class="hud-save-status" id="mark43-save-status" role="status">Progress saves automatically.</p>
    </div>
    <div class="mark43-world-strip" aria-label="Four-level story track">
      <span class="world-track-level" aria-hidden="true"></span>
      <span class="world-track-level" aria-hidden="true"></span>
      <span class="world-track-level" aria-hidden="true"></span>
      <span class="world-track-level" aria-hidden="true"></span>
      <a class="world-level-link" data-world-level="1" href="index.html"><span class="world-level-marker">01</span><span class="world-level-name">Briefing</span></a>
      <a class="world-level-link" data-world-level="2" href="about.html"><span class="world-level-marker">02</span><span class="world-level-name">Shaki &amp; FHN</span></a>
      <a class="world-level-link" data-world-level="3" href="projects.html"><span class="world-level-marker">03</span><span class="world-level-name">Tech Lab</span></a>
      <a class="world-level-link" data-world-level="4" href="resume.html"><span class="world-level-marker">04</span><span class="world-level-name">Finale</span></a>
      <div class="mark43-avatar-badge" id="mark43-avatar-badge" aria-label="MARK 43 avatar in transit">
        <img src="assets/mark43.jpeg" alt="Umud Majidli in the Mark 43 suit" fetchpriority="high">
      </div>
      <span class="world-strip-caption">FIELD ROUTE · SHAKI → ADA → NEXT</span>
    </div>
  </div>
  <div class="game-celebration" id="game-celebration" aria-hidden="true"></div>
`;

function createDefaultState() {
  return {
    completedLevels: [],
    beacons: [],
    zeroModules: [],
    zeroLaunched: false,
    coderProgress: 0,
    codeLines: [],
    qrScans: 0,
    sensorAligned: false,
    checkmateSolved: false,
    soundMuted: true,
    celebrated: false
  };
}

function normalizeState(saved) {
  if (!saved || typeof saved !== "object") {
    return createDefaultState();
  }

  const knownModules = ["Hull", "Motor", "Sensor"];
  const completedLevels = Array.isArray(saved.completedLevels)
    ? [...new Set(saved.completedLevels.map(Number).filter((level) => Number.isInteger(level) && level >= 1 && level <= 4))]
    : [];
  const beacons = Array.isArray(saved.beacons)
    ? [...new Set(saved.beacons.map(Number).filter((beacon) => Number.isInteger(beacon) && beacon >= 1 && beacon <= 3))]
    : [];
  const zeroModules = Array.isArray(saved.zeroModules)
    ? knownModules.filter((module) => saved.zeroModules.includes(module))
    : [];
  const coderProgress = Math.max(0, Math.min(100, Math.round((Number(saved.coderProgress) || 0) / 10) * 10));
  const codeLines = Array.isArray(saved.codeLines) ? saved.codeLines.filter((line) => typeof line === "string").slice(-6) : [];

  return {
    completedLevels,
    beacons,
    zeroModules,
    zeroLaunched: Boolean(saved.zeroLaunched),
    coderProgress,
    codeLines,
    qrScans: Math.max(0, Math.min(3, Math.floor(Number(saved.qrScans) || 0))),
    sensorAligned: Boolean(saved.sensorAligned),
    checkmateSolved: Boolean(saved.checkmateSolved),
    soundMuted: saved.soundMuted !== false,
    celebrated: Boolean(saved.celebrated)
  };
}

let storageAvailable = true;
let storageNotice = "";
let state = createDefaultState();

try {
  const storedState = window.localStorage.getItem(storageKey);
  if (storedState) {
    try {
      state = normalizeState(JSON.parse(storedState));
    } catch (error) {
      if (error instanceof SyntaxError) {
        storageNotice = "Saved progress was unreadable; a fresh story is ready.";
      } else {
        throw error;
      }
    }
  }
} catch (error) {
  if (error && error.name === "SecurityError") {
    storageAvailable = false;
    storageNotice = "Browser storage is blocked; progress lasts for this visit.";
  } else {
    throw error;
  }
}

const powerLabel = document.querySelector("#mark43-power-label");
const powerMeter = document.querySelector("#mark43-power-meter");
const powerFill = document.querySelector("#mark43-power-fill");
const xpDisplay = document.querySelector("#mark43-xp");
const missionDisplay = document.querySelector("#mark43-missions");
const currentLevelDisplay = document.querySelector("#mark43-current-level");
const saveStatus = document.querySelector("#mark43-save-status");
const soundToggle = document.querySelector("#mark43-sound-toggle");
const avatarBadge = document.querySelector("#mark43-avatar-badge");
let audioContext = null;
let sensorPoint = { x: 0.18, y: 0.75 };

function saveState() {
  if (!storageAvailable) {
    return;
  }
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(state));
    storageNotice = "";
  } catch (error) {
    if (error && (error.name === "SecurityError" || error.name === "QuotaExceededError")) {
      storageAvailable = false;
      storageNotice = "Progress could not be saved in this browser.";
    } else {
      throw error;
    }
  }
}

function getXp() {
  return state.completedLevels.length * 100
    + state.beacons.length * 10
    + state.zeroModules.length * 5
    + (state.zeroLaunched ? 20 : 0)
    + state.coderProgress
    + state.qrScans * 5
    + (state.sensorAligned ? 20 : 0)
    + (state.checkmateSolved ? 25 : 0);
}

function renderHud() {
  const power = state.completedLevels.length * 25;
  const nextLevel = Math.min(4, Math.max(pageLevel, ...state.completedLevels.map((level) => level + 1)));
  const positions = [7, 35, 65, 93];

  powerLabel.textContent = `${power}%`;
  powerFill.style.width = `${power}%`;
  powerMeter.setAttribute("aria-valuenow", String(power));
  powerMeter.setAttribute("aria-valuetext", `${power} percent`);
  xpDisplay.textContent = String(getXp());
  missionDisplay.textContent = `${state.completedLevels.length} / 4`;
  currentLevelDisplay.textContent = `LEVEL ${String(pageLevel).padStart(2, "0")}`;
  soundToggle.textContent = state.soundMuted ? "Unmute Audio" : "Mute Audio";
  soundToggle.setAttribute("aria-pressed", String(!state.soundMuted));
  avatarBadge.style.left = `${positions[nextLevel - 1]}%`;

  document.querySelectorAll("[data-world-level]").forEach((link) => {
    const level = Number(link.dataset.worldLevel);
    const complete = state.completedLevels.includes(level);
    link.classList.toggle("is-complete", complete);
    if (level === pageLevel) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
    const marker = link.querySelector(".world-level-marker");
    marker.textContent = complete ? "✓" : String(level).padStart(2, "0");
  });

  saveStatus.textContent = storageNotice || (storageAvailable
    ? `AUTO-SAVE ON · ${state.completedLevels.length} / 4 LEVELS CLEARED`
    : "SESSION-ONLY PROGRESS");
}

function persistAndRender() {
  saveState();
  renderAll();
}

function allLevelsComplete() {
  return state.completedLevels.length === 4;
}

function playTone(frequency = 540, duration = 0.1) {
  if (state.soundMuted || typeof window.AudioContext !== "function") {
    return;
  }
  if (!audioContext) {
    audioContext = new window.AudioContext();
  }
  if (audioContext.state === "suspended") {
    audioContext.resume().catch(() => {
      state.soundMuted = true;
      saveState();
      renderHud();
    });
    return;
  }

  const now = audioContext.currentTime;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(frequency, now);
  gain.gain.setValueAtTime(0.035, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start(now);
  oscillator.stop(now + duration);
}

function celebrateStory() {
  const layer = document.querySelector("#game-celebration");
  const colors = ["#dc2626", "#f59e0b", "#06b6d4", "#f8fafc"];
  layer.replaceChildren();
  for (let index = 0; index < 42; index += 1) {
    const particle = document.createElement("span");
    particle.className = "game-particle";
    particle.style.setProperty("--x", `${Math.random() * 100}%`);
    particle.style.setProperty("--w", `${5 + Math.random() * 7}px`);
    particle.style.setProperty("--h", `${8 + Math.random() * 12}px`);
    particle.style.setProperty("--color", colors[index % colors.length]);
    particle.style.setProperty("--delay", `${Math.random() * 0.7}s`);
    particle.style.setProperty("--rotate", `${Math.round(Math.random() * 720 - 360)}deg`);
    layer.append(particle);
  }
  window.setTimeout(() => layer.replaceChildren(), 3200);
}

function completeLevel(level) {
  if (state.completedLevels.includes(level)) {
    return false;
  }

  state.completedLevels.push(level);
  state.completedLevels.sort((left, right) => left - right);
  const shouldCelebrate = allLevelsComplete() && !state.celebrated;
  if (shouldCelebrate) {
    state.celebrated = true;
  }
  saveState();
  renderAll();
  playTone(740, 0.18);
  if (shouldCelebrate) {
    celebrateStory();
  }
  return true;
}

function renderLevelOne() {
  const button = document.querySelector("#level-one-power");
  if (!button) {
    return;
  }
  const complete = state.completedLevels.includes(1);
  button.disabled = complete;
  button.textContent = complete
    ? "Briefing Complete · Suit Power +25%"
    : "Power Up Suit (+25%) & Start Journey";
  document.querySelector("#level-one-status").textContent = complete
    ? "Suit powered. Your journey is underway—continue to Level 2."
    : "Complete the briefing to charge the suit and begin the journey.";
}

function renderAboutGames() {
  const beacons = document.querySelectorAll("[data-shaki-beacon]");
  if (!beacons.length) {
    return;
  }

  beacons.forEach((button) => {
    const lit = state.beacons.includes(Number(button.dataset.shakiBeacon));
    button.classList.toggle("is-lit", lit);
    button.setAttribute("aria-pressed", String(lit));
  });
  document.querySelector("#shaki-progress-label").textContent = `${state.beacons.length} / 3 lit`;
  document.querySelector("#shaki-progress-fill").style.width = `${(state.beacons.length / 3) * 100}%`;
  document.querySelector("#shaki-game-status").textContent = state.beacons.length === 3
    ? "All three beacons are lit across the Shaki skyline."
    : `Light all three to complete this objective. ${3 - state.beacons.length} remaining.`;

  document.querySelectorAll("[data-zero-module]").forEach((button) => {
    const built = state.zeroModules.includes(button.dataset.zeroModule);
    button.classList.toggle("is-built", built);
    button.disabled = state.zeroLaunched;
  });
  document.querySelector("#zero-boat").classList.toggle("is-launched", state.zeroLaunched);
  document.querySelector("#zero-launch").disabled = state.zeroModules.length !== 3 || state.zeroLaunched;
  document.querySelector("#zero-game-status").textContent = state.zeroLaunched
    ? "Zero has crossed the bay and reached the rescue marker."
    : state.zeroModules.length === 3
      ? "All modules secured. Launch the vessel!"
      : `Build in order: Hull → Motor → Sensor. ${state.zeroModules.length} / 3 ready.`;
}

function renderCodeLines() {
  const terminal = document.querySelector("#terminal-lines");
  if (!terminal) {
    return;
  }
  terminal.replaceChildren();
  if (!state.codeLines.length) {
    const placeholder = document.createElement("p");
    placeholder.textContent = "// waiting for first keystroke...";
    terminal.append(placeholder);
    return;
  }
  state.codeLines.forEach((code, index) => {
    const line = document.createElement("p");
    const number = document.createElement("span");
    number.textContent = `${String(Math.max(1, state.coderProgress / 10 - state.codeLines.length + index + 1)).padStart(2, "0")} `;
    line.append(number, document.createTextNode(code));
    terminal.append(line);
  });
}

function renderProjectsGames() {
  const coderMeter = document.querySelector("#coder-meter");
  if (!coderMeter) {
    return;
  }

  document.querySelector("#coder-percent").textContent = `${state.coderProgress}%`;
  coderMeter.setAttribute("aria-valuenow", String(state.coderProgress));
  document.querySelector("#coder-meter-fill").style.width = `${state.coderProgress}%`;
  const typeCodeButton = document.querySelector("#type-code");
  typeCodeButton.disabled = state.coderProgress >= 100;
  typeCodeButton.textContent = state.coderProgress >= 100 ? "SPRINT COMPLETE ✓" : "TYPE CODE ⌨";
  document.querySelector("#coder-status").textContent = state.coderProgress >= 100
    ? "Sprint complete. Project code shipped!"
    : "Every key adds a line. Reach 100% to clear the sprint.";
  renderCodeLines();

  const qrStatus = document.querySelector("#qr-status");
  document.querySelector("#loyalty-points").textContent = `${state.qrScans * 10} pts`;
  qrStatus.textContent = state.qrScans >= 3
    ? "3 / 3 orders served · Loyalty discount unlocked!"
    : `Orders served: ${state.qrScans} / 3.`;
  document.querySelector("#scan-order").disabled = state.qrScans >= 3;

  const sensorPad = document.querySelector("#sensor-pad");
  const sensorCursor = document.querySelector("#sensor-cursor");
  if (state.sensorAligned) {
    sensorPoint = { x: 0.72, y: 0.34 };
    sensorPad.classList.add("is-aligned");
    document.querySelector("#sensor-indicator").textContent = "TARGET LOCKED";
    document.querySelector("#sensor-indicator").classList.add("is-aligned");
    document.querySelector("#sensor-status").textContent = "Hand cursor aligned with the target ring.";
  } else {
    sensorPad.classList.remove("is-aligned");
    document.querySelector("#sensor-indicator").textContent = "SEARCHING";
    document.querySelector("#sensor-indicator").classList.remove("is-aligned");
    document.querySelector("#sensor-status").textContent = "Target coordinates: 72%, 34%.";
  }
  sensorCursor.style.left = `${sensorPoint.x * 100}%`;
  sensorCursor.style.top = `${sensorPoint.y * 100}%`;

  const tasksComplete = state.coderProgress >= 100 && state.qrScans >= 3 && state.sensorAligned;
  document.querySelector("#startup-status").textContent = tasksComplete
    ? "Both startup tasks complete. Level 3 cleared!"
    : "Finish the coding sprint, serve three orders, and align the sensor to clear Level 3.";
}

function renderFinalMission() {
  const board = document.querySelector("#final-chessboard");
  if (!board) {
    return;
  }

  const source = board.querySelector('[data-square="C2"]');
  const target = board.querySelector('[data-square="B2"]');
  if (state.checkmateSolved) {
    source.textContent = "";
    source.setAttribute("aria-label", "C2, empty");
    target.textContent = "♕";
    target.classList.remove("is-winning-move");
    target.classList.add("is-solved");
    target.setAttribute("aria-label", "B2, white queen delivers checkmate");
    board.querySelectorAll(".puzzle-square").forEach((square) => {
      square.disabled = true;
    });
  }

  const badgeLabels = ["Briefing", "Shaki & FHN", "Tech Lab & Startups", "Grandmaster Finale"];
  const badgeList = document.querySelector("#unlocked-badges");
  badgeList.replaceChildren();
  badgeLabels.forEach((label, index) => {
    const item = document.createElement("li");
    const icon = document.createElement("span");
    const text = document.createElement("span");
    const unlocked = state.completedLevels.includes(index + 1);
    item.className = `unlocked-badge ${unlocked ? "is-unlocked" : ""}`;
    icon.className = "unlocked-badge-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = unlocked ? "✓" : "◦";
    text.textContent = `Level ${index + 1} · ${label}`;
    item.append(icon, text);
    badgeList.append(item);
  });

  const complete = allLevelsComplete();
  document.querySelector("#finale-progress-status").textContent = complete
    ? "All four mission badges unlocked. Suit Power is at 100%."
    : `${state.completedLevels.length} / 4 levels complete. Finish the other levels to charge the reactor to 100%.`;
  document.querySelector("#final-mission-status").textContent = state.checkmateSolved
    ? complete
      ? "Checkmate! Qb2# wins. The Mark 43 reactor is at 100%."
      : `Checkmate! Qb2# wins. Complete ${4 - state.completedLevels.length} more level(s) to reach 100%.`
    : "Click the highlighted B2 square to play Qb2#.";
  document.querySelector("#full-resume-panel").hidden = !complete;
}

function renderAll() {
  renderHud();
  renderLevelOne();
  renderAboutGames();
  renderProjectsGames();
  renderFinalMission();
}

function maybeCompleteAbout() {
  if (state.beacons.length === 3 && state.zeroLaunched) {
    completeLevel(2);
  }
}

function maybeCompleteProjects() {
  if (state.coderProgress >= 100 && state.qrScans >= 3 && state.sensorAligned) {
    completeLevel(3);
  }
}

function addCodeProgress() {
  if (state.coderProgress >= 100) {
    return;
  }

  state.coderProgress = Math.min(100, state.coderProgress + 10);
  const code = codeSamples[(state.coderProgress / 10 - 1) % codeSamples.length];
  state.codeLines.push(code);
  state.codeLines = state.codeLines.slice(-6);
  saveState();
  renderAll();
  playTone(480 + (state.coderProgress % 4) * 35, 0.06);
  maybeCompleteProjects();
}

function setSensorPosition(x, y) {
  const nextX = Math.max(0.04, Math.min(0.96, x));
  const nextY = Math.max(0.08, Math.min(0.92, y));
  sensorPoint = { x: nextX, y: nextY };

  const cursor = document.querySelector("#sensor-cursor");
  if (cursor) {
    cursor.style.left = `${nextX * 100}%`;
    cursor.style.top = `${nextY * 100}%`;
  }

  const pad = document.querySelector("#sensor-pad");
  if (!pad || state.sensorAligned) {
    return;
  }
  const bounds = pad.getBoundingClientRect();
  const distance = Math.hypot((nextX - 0.72) * bounds.width, (nextY - 0.34) * bounds.height);
  if (distance <= Math.min(bounds.width, bounds.height) * 0.18) {
    state.sensorAligned = true;
    saveState();
    renderAll();
    playTone(780, 0.16);
    maybeCompleteProjects();
  }
}

function maybeCelebrateOnLoad() {
  if (allLevelsComplete() && !state.celebrated) {
    state.celebrated = true;
    saveState();
    celebrateStory();
  }
}

function handleBeaconClick(button) {
  const beacon = Number(button.dataset.shakiBeacon);
  if (state.beacons.includes(beacon)) {
    return;
  }
  state.beacons.push(beacon);
  state.beacons.sort((left, right) => left - right);
  saveState();
  renderAll();
  playTone(440 + state.beacons.length * 75);
  maybeCompleteAbout();
}

function handleModuleClick(button) {
  if (state.zeroLaunched) {
    return;
  }
  const order = ["Hull", "Motor", "Sensor"];
  const selected = button.dataset.zeroModule;
  const expected = order[state.zeroModules.length];
  if (selected !== expected) {
    state.zeroModules = [];
    saveState();
    renderAll();
    document.querySelector("#zero-game-status").textContent = "Wrong order. Rebuild Hull → Motor → Sensor.";
    playTone(220, 0.12);
    return;
  }
  state.zeroModules.push(selected);
  saveState();
  renderAll();
  playTone(460 + state.zeroModules.length * 60);
}

function launchZero() {
  if (state.zeroModules.length !== 3 || state.zeroLaunched) {
    return;
  }
  state.zeroLaunched = true;
  saveState();
  renderAll();
  playTone(360, 0.2);
  window.setTimeout(maybeCompleteAbout, 1150);
}

function scanOrder() {
  if (state.qrScans >= 3) {
    return;
  }
  state.qrScans += 1;
  saveState();
  renderAll();
  playTone(520 + state.qrScans * 60);
  maybeCompleteProjects();
}

function solveFinalPuzzle(square) {
  if (state.checkmateSolved) {
    return;
  }
  if (square.dataset.square !== "B2") {
    document.querySelector("#final-mission-status").textContent = "Try the glowing B2 square: move the white queen from C2 to B2#.";
    return;
  }

  state.checkmateSolved = true;
  saveState();
  renderAll();
  playTone(850, 0.2);
  completeLevel(4);
}

function resetFullStory() {
  try {
    window.localStorage.removeItem(storageKey);
  } catch (error) {
    if (error && error.name === "SecurityError") {
      storageNotice = "Storage is blocked; the story will reset for this visit.";
    } else {
      throw error;
    }
  }
  state = createDefaultState();
  window.location.href = "index.html";
}

document.querySelector("#level-one-power")?.addEventListener("click", () => {
  if (completeLevel(1)) {
    document.querySelector("#level-one-status").textContent = "Suit powered by 25%. Your journey is underway!";
  }
});

document.querySelectorAll("[data-shaki-beacon]").forEach((button) => {
  button.addEventListener("click", () => handleBeaconClick(button));
});

document.querySelectorAll("[data-zero-module]").forEach((button) => {
  button.addEventListener("click", () => handleModuleClick(button));
});

document.querySelector("#zero-launch")?.addEventListener("click", launchZero);
document.querySelector("#type-code")?.addEventListener("click", () => addCodeProgress());
document.querySelector("#scan-order")?.addEventListener("click", scanOrder);

const sensorPad = document.querySelector("#sensor-pad");
if (sensorPad) {
  const moveSensorFromPointer = (event) => {
    const bounds = sensorPad.getBoundingClientRect();
    setSensorPosition((event.clientX - bounds.left) / bounds.width, (event.clientY - bounds.top) / bounds.height);
  };
  sensorPad.addEventListener("pointermove", moveSensorFromPointer);
  sensorPad.addEventListener("pointerdown", moveSensorFromPointer);
  sensorPad.addEventListener("keydown", (event) => {
    const movement = {
      ArrowUp: [0, -0.04],
      ArrowDown: [0, 0.04],
      ArrowLeft: [-0.04, 0],
      ArrowRight: [0.04, 0]
    }[event.key];
    if (!movement) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    setSensorPosition(sensorPoint.x + movement[0], sensorPoint.y + movement[1]);
  });
}

document.querySelectorAll(".puzzle-square").forEach((square) => {
  square.addEventListener("click", () => solveFinalPuzzle(square));
});

document.querySelector("#reset-full-story")?.addEventListener("click", resetFullStory);

if (typeof window.AudioContext === "function") {
  soundToggle.addEventListener("click", () => {
    state.soundMuted = !state.soundMuted;
    if (!state.soundMuted && !audioContext) {
      audioContext = new window.AudioContext();
    }
    if (!state.soundMuted && audioContext.state === "suspended") {
      audioContext.resume().catch(() => {
        state.soundMuted = true;
        saveState();
        renderHud();
      });
    }
    saveState();
    renderHud();
  });
} else {
  soundToggle.disabled = true;
  soundToggle.textContent = "Audio Unavailable";
  soundToggle.setAttribute("aria-label", "Web Audio is unavailable in this browser");
}

document.addEventListener("keydown", (event) => {
  if (pageLevel !== 3 || state.coderProgress >= 100) {
    return;
  }
  if (event.ctrlKey || event.metaKey || event.altKey || ["Shift", "Control", "Alt", "Meta"].includes(event.key)) {
    return;
  }
  if ((event.key === "Enter" || event.key === " ") && event.target instanceof Element && event.target.closest("#type-code")) {
    return;
  }
  addCodeProgress();
});

renderAll();
maybeCompleteAbout();
maybeCompleteProjects();
maybeCelebrateOnLoad();
