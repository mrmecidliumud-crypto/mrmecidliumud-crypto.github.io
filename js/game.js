(() => {
  const canvas = document.querySelector("#adventure-canvas");
  if (!canvas) return;

  const context = canvas.getContext("2d");
  if (!context) return;

  const WORLD_WIDTH = 8200;
  const VIEW_WIDTH = 960;
  const VIEW_HEIGHT = 500;
  const FIXED_STEP = 1000 / 60;
  const MAX_SHIELDS = 3;
  const gameShell = document.querySelector("#game-shell");
  const startOverlay = document.querySelector("#start-overlay");
  const victoryOverlay = document.querySelector("#victory-overlay");
  const discoveryStrip = document.querySelector("#discovery-strip");
  const discoveryEmpty = document.querySelector("#discovery-empty");
  const touchButtons = [...document.querySelectorAll(".touch-button")];
  const soundButton = document.querySelector("#sound-toggle");
  const avatarImage = new Image();
  avatarImage.src = "assets/mark43.jpeg";

  const biomes = [
    { start: 0, end: 1500, name: "Shaki Dawn & FHN Bay", sky: ["#ec704c", "#f7a65d", "#ffd995", "#f6e5bb"], ground: "#8cad65" },
    { start: 1500, end: 3200, name: "ADA University Campus", sky: ["#4c9fbb", "#80c6d1", "#c5e1c2", "#f5dfa4"], ground: "#729b62" },
    { start: 3200, end: 5100, name: "Startup City Neon Dusk", sky: ["#121c3b", "#253d66", "#71506e", "#e8836b"], ground: "#435d59" },
    { start: 5100, end: 6500, name: "Grandmaster Chess Bridge", sky: ["#182c4d", "#385576", "#84617d", "#edaa78"], ground: "#586274" },
    { start: 6500, end: WORLD_WIDTH, name: "Shaki Peak Ascent", sky: ["#0c2442", "#315e83", "#87abc1", "#eff6f4"], ground: "#eaf1ed" }
  ];

  const orbs = [
    { x: 210, y: 340, label: "Coastline", zone: 0 }, { x: 430, y: 285, label: "Python", zone: 0 },
    { x: 590, y: 335, label: "FHN Bay", zone: 0 }, { x: 810, y: 335, label: "Kater crossing", zone: 0 },
    { x: 1050, y: 315, label: "Rescue craft", zone: 0 }, { x: 1290, y: 295, label: "Shaki roots", zone: 0 },
    { x: 1620, y: 345, label: "ADA CS", zone: 1 }, { x: 1840, y: 285, label: "Breadboard", zone: 1 },
    { x: 2040, y: 230, label: "Python", zone: 1 }, { x: 2310, y: 330, label: "Hour of Code", zone: 1 },
    { x: 2600, y: 245, label: "LEGO EV3", zone: 1 }, { x: 2890, y: 315, label: "Git", zone: 1 },
    { x: 3320, y: 335, label: "Hope-AI", zone: 2 }, { x: 3590, y: 275, label: "Switch One", zone: 2 },
    { x: 3880, y: 325, label: "Esifaris", zone: 2 }, { x: 4230, y: 250, label: "KinetixHand", zone: 2 },
    { x: 4610, y: 315, label: "NationForge", zone: 2 }, { x: 4900, y: 280, label: "Launch spark", zone: 2 },
    { x: 5200, y: 335, label: "Opening move", zone: 3 }, { x: 5450, y: 275, label: "Knight's route", zone: 3 },
    { x: 5700, y: 335, label: "FIDE goal", zone: 3 }, { x: 5920, y: 250, label: "Strategy", zone: 3 },
    { x: 6140, y: 315, label: "Languages", zone: 3 }, { x: 6300, y: 285, label: "Crown", zone: 3 },
    { x: 6700, y: 350, label: "First ridge", zone: 4 }, { x: 7000, y: 295, label: "Camp one", zone: 4 },
    { x: 7300, y: 250, label: "Alpine trail", zone: 4 }, { x: 7570, y: 205, label: "High pass", zone: 4 },
    { x: 7820, y: 175, label: "Summit ridge", zone: 4 }, { x: 8090, y: 140, label: "Summit light", zone: 4 }
  ];

  const platforms = [
    { x: 250, y: 350, width: 120 }, { x: 430, y: 295, width: 125 },
    { x: 560, y: 350, width: 90 }, { x: 1150, y: 350, width: 130 },
    { x: 1300, y: 285, width: 105 }, { x: 1610, y: 350, width: 145 },
    { x: 1830, y: 295, width: 145 }, { x: 2070, y: 245, width: 145 },
    { x: 2320, y: 335, width: 145 }, { x: 2580, y: 270, width: 150 },
    { x: 2840, y: 330, width: 150 }, { x: 3320, y: 345, width: 145 },
    { x: 3560, y: 285, width: 145 }, { x: 3830, y: 340, width: 145 },
    { x: 4070, y: 270, width: 150 }, { x: 4350, y: 325, width: 145 },
    { x: 4600, y: 260, width: 145 }, { x: 4840, y: 330, width: 145 },
    { x: 5200, y: 350, width: 145 }, { x: 5460, y: 300, width: 145 },
    { x: 5720, y: 350, width: 145 }, { x: 5980, y: 285, width: 145 },
    { x: 6220, y: 335, width: 120 },
    ...[6740, 7040, 7340, 7640, 7860].map((x) => ({ x, y: getMountainGroundY(x) - 48, width: 125, mountain: true }))
  ];

  const gates = [
    { x: 1450, zone: 0 }, { x: 3150, zone: 1 },
    { x: 5050, zone: 2 }, { x: 6400, zone: 3 }
  ];

  const checkpointData = [
    { x: 1370, name: "SHAKI · FHN BAY", note: "FIELD NOTE 01" },
    { x: 3070, name: "ADA UNIVERSITY", note: "FIELD NOTE 02" },
    { x: 4970, name: "STARTUP CITY", note: "FIELD NOTE 03" },
    { x: 6320, name: "CHESS BRIDGE", note: "FIELD NOTE 04" },
    { x: 8020, name: "SHAKI SUMMIT", note: "FIELD NOTE 05" }
  ];

  const springPads = [
    { x: 1950, y: 420, activated: false, phase: 0 },
    { x: 2700, y: 420, activated: false, phase: 2 }
  ];
  const floorSwitches = [
    { x: 3765, label: "HOPE-AI", active: false },
    { x: 4300, label: "ESIFARIS", active: false },
    { x: 4800, label: "KINETIXHAND", active: false }
  ];
  const crownSwitch = { x: 6365, active: false };
  const campfires = [
    { x: 7000, reached: false, label: "REST CAMP 1" },
    { x: 7600, reached: false, label: "REST CAMP 2" }
  ];
  const shieldOrbs = [
    { x: 2470, y: 210, collected: false },
    { x: 5810, y: 245, collected: false }
  ];
  const hazards = [
    { x: 2110, range: 95, baseY: 330, amp: 40, rate: 1.4, phase: .4, kind: "spark" },
    { x: 2800, range: 80, baseY: 320, amp: 35, rate: 1.2, phase: 2.2, kind: "spark" },
    { x: 3580, range: 105, baseY: 322, amp: 26, rate: 1.1, phase: .6, kind: "drone" },
    { x: 4235, range: 115, baseY: 305, amp: 32, rate: 1.25, phase: 1.8, kind: "drone" },
    { x: 4770, range: 100, baseY: 325, amp: 28, rate: 1.3, phase: 2.8, kind: "drone" },
    { x: 5470, range: 45, baseY: 395, amp: 5, rate: 1, phase: .5, kind: "rook" },
    { x: 5840, range: 55, baseY: 390, amp: 9, rate: .9, phase: 1.8, kind: "knight" },
    { x: 6140, range: 42, baseY: 395, amp: 4, rate: 1.1, phase: 2.4, kind: "rook" }
  ];
  hazards.forEach((hazard) => {
    hazard.currentX = hazard.x;
    hazard.currentY = hazard.baseY;
  });

  const player = {
    x: 90, y: 372, width: 38, height: 48, vx: 0, vy: 0,
    grounded: false, onBoat: false, facing: 1, jetFuel: 100, tilt: 0
  };
  const inputs = { left: false, right: false, jump: false, sprint: false };
  const particles = [];
  const toasts = [];
  const fireworks = [];
  const collected = new Set();
  const reachedCheckpoints = new Set();
  const activatedGates = new Set();
  const keys = new Map([
    ["ArrowLeft", "left"], ["a", "left"], ["A", "left"],
    ["ArrowRight", "right"], ["d", "right"], ["D", "right"],
    ["Space", "jump"], ["ArrowUp", "jump"], ["w", "jump"], ["W", "jump"]
  ]);
  const boat = { x: boatXAt(0), previousX: boatXAt(0), dx: 0, y: 400, width: 190 };

  let active = false;
  let keyboardEnabled = false;
  let missionComplete = false;
  let muted = true;
  let audioContext = null;
  let cameraX = 0;
  let lastTimestamp = 0;
  let accumulator = 0;
  let frameNumber = 0;
  let startedAt = 0;
  let elapsedSeconds = 0;
  let invulnerableUntil = 0;
  let previousJump = false;
  let lastHudFrame = 0;
  let shields = MAX_SHIELDS;
  let screenShake = 0;
  let lastRespawnX = 70;
  let lastGateMessage = -1;
  let visualTime = 0;

  function getMountainGroundY(x) {
    if (x < 6500) return 420;
    if (x < 7950) return 420 - ((x - 6500) / 1450) * 250;
    return 170;
  }

  function boatXAt(time) {
    return 760 + (Math.sin(time * .62) + 1) * 150;
  }

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

  function roundedRectPath(target, x, y, width, height, radius) {
    const r = Math.min(radius, width / 2, height / 2);
    target.beginPath();
    target.moveTo(x + r, y);
    target.lineTo(x + width - r, y);
    target.quadraticCurveTo(x + width, y, x + width, y + r);
    target.lineTo(x + width, y + height - r);
    target.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
    target.lineTo(x + r, y + height);
    target.quadraticCurveTo(x, y + height, x, y + height - r);
    target.lineTo(x, y + r);
    target.quadraticCurveTo(x, y, x + r, y);
    target.closePath();
  }

  function getGroundY(x) {
    if (x >= 650 && x <= 1150) return 560;
    return getMountainGroundY(x);
  }

  function biomeAt(x) {
    return biomes.findIndex((biome) => x >= biome.start && x < biome.end);
  }

  function elevationAt(x) {
    const points = [
      [0, 0], [1500, 0], [3200, 450], [5100, 900],
      [6500, 1600], [7950, 3000], [WORLD_WIDTH, 3000]
    ];
    for (let index = 1; index < points.length; index += 1) {
      if (x <= points[index][0]) {
        const [x0, y0] = points[index - 1];
        const [x1, y1] = points[index];
        return Math.round(y0 + ((x - x0) / (x1 - x0)) * (y1 - y0));
      }
    }
    return 3000;
  }

  function zoneOrbCount(zone) {
    let count = 0;
    orbs.forEach((orb, index) => {
      if (orb.zone === zone && collected.has(index)) count += 1;
    });
    return count;
  }

  function gateIsReady(index) {
    const gate = gates[index];
    const orbsReady = zoneOrbCount(gate.zone) >= 3;
    if (index === 0) return orbsReady;
    if (index === 1) return orbsReady || springPads.every((pad) => pad.activated);
    if (index === 2) return orbsReady || floorSwitches.every((plate) => plate.active);
    return orbsReady || crownSwitch.active;
  }

  function gateObjective(index) {
    const count = zoneOrbCount(index);
    if (index === 0) return `Collect 3 Zone Orbs (${count}/3)`;
    if (index === 1) {
      const springs = springPads.filter((pad) => pad.activated).length;
      return `Collect 3 Zone Orbs (${count}/3) · Activate 2 Spring Pads (${springs}/2)`;
    }
    if (index === 2) {
      const switches = floorSwitches.filter((plate) => plate.active).length;
      return `Collect 3 Zone Orbs (${count}/3) · Activate Switches (${switches}/3)`;
    }
    return `Collect 3 Zone Orbs (${count}/3) · Activate Golden Crown Switch`;
  }

  function currentObjective() {
    const index = biomeAt(player.x + player.width / 2);
    if (index >= 4) return "Summit route: reach the flag at 8,020m";
    if (activatedGates.has(index)) return `Zone ${index + 1} clear · continue to ${biomes[index + 1].name}`;
    const gateIndex = index;
    return `Zone ${index + 1}: ${gateObjective(gateIndex)}`;
  }

  function playTone(kind) {
    if (muted) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    if (!audioContext) audioContext = new AudioContext();
    if (audioContext.state === "suspended") audioContext.resume();
    const now = audioContext.currentTime;
    const settings = {
      jump: [230, 420, .12, "sine"],
      orb: [640, 920, .1, "sine"],
      switch: [360, 720, .28, "triangle"],
      hit: [190, 90, .22, "sawtooth"]
    }[kind];
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = settings[3];
    oscillator.frequency.setValueAtTime(settings[0], now);
    oscillator.frequency.exponentialRampToValueAtTime(settings[1], now + settings[2]);
    gain.gain.setValueAtTime(.0001, now);
    gain.gain.exponentialRampToValueAtTime(.1, now + .012);
    gain.gain.exponentialRampToValueAtTime(.0001, now + settings[2]);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start(now);
    oscillator.stop(now + settings[2] + .02);
  }

  function addToast(x, y, text, color = "#704c16") {
    toasts.push({ x, y, text, color, life: 1.65, maxLife: 1.65 });
  }

  function addParticles(x, y, count, colors, speed = 2.5, kind = "spark") {
    for (let index = 0; index < count; index += 1) {
      const angle = Math.random() * Math.PI * 2;
      const velocity = Math.random() * speed + .45;
      particles.push({
        x, y,
        vx: Math.cos(angle) * velocity,
        vy: Math.sin(angle) * velocity - .8,
        life: .35 + Math.random() * .5,
        maxLife: .85,
        size: 2 + Math.random() * 3,
        color: colors[Math.floor(Math.random() * colors.length)],
        kind
      });
    }
  }

  function addFireworks(x, y) {
    const colors = ["#d9a441", "#db7257", "#467d5b", "#f7f5eb", "#76a6b0", "#f0a3c2"];
    for (let burst = 0; burst < 8; burst += 1) {
      const centerX = x + (Math.random() - .5) * 420;
      const centerY = y + (Math.random() - .5) * 210;
      for (let index = 0; index < 30; index += 1) {
        const angle = (index / 30) * Math.PI * 2;
        const speed = 1.4 + Math.random() * 4.2;
        fireworks.push({
          x: centerX, y: centerY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.2,
          size: 2 + Math.random() * 3,
          life: .9 + Math.random() * .8,
          maxLife: 1.7,
          color: colors[Math.floor(Math.random() * colors.length)]
        });
      }
    }
  }

  function formatTime(seconds) {
    const total = Math.floor(seconds);
    const minutes = Math.floor(total / 60).toString().padStart(2, "0");
    const remainder = (total % 60).toString().padStart(2, "0");
    return `${minutes}:${remainder}`;
  }

  function updateHud() {
    document.querySelector("#timer-stat").textContent = `Time: ${formatTime(elapsedSeconds)}`;
    const shieldText = `${"♥ ".repeat(shields)}${"♡ ".repeat(MAX_SHIELDS - shields)}`.trim();
    const shieldStat = document.querySelector("#shield-stat");
    shieldStat.textContent = `Shields: ${shieldText}`;
    shieldStat.setAttribute("aria-label", `${shields} of ${MAX_SHIELDS} shields`);
    document.querySelector("#orb-stat").textContent = `Orbs: ${collected.size}/${orbs.length}`;
    const elevation = elevationAt(player.x);
    const elevationText = missionComplete && elevation >= 3000
      ? "Elevation: 3,000m+"
      : `Elevation: ${elevation.toLocaleString()}m → 3,000m+`;
    document.querySelector("#elevation-stat").textContent = elevationText;
    document.querySelector("#objective-stat").textContent = currentObjective();
  }

  function addDiscovery(index) {
    if (reachedCheckpoints.has(index)) return;
    reachedCheckpoints.add(index);
    const template = document.querySelector(`#discovery-template-${index + 1}`);
    const card = template.content.firstElementChild.cloneNode(true);
    card.dataset.discovery = String(index);
    discoveryEmpty.hidden = true;
    discoveryStrip.append(card);
    document.querySelector("#discovery-count").textContent = `${reachedCheckpoints.size} / 5 field notes`;
    const checkpoint = checkpointData[index];
    addToast(checkpoint.x, getGroundY(checkpoint.x) - 72, `CHECKPOINT: ${checkpoint.name}!`, "#1b4332");
    addParticles(checkpoint.x + 18, getGroundY(checkpoint.x) - 48, 25, ["#f5c55e", "#fff1bd", "#f7f4e8"], 3.2);
    screenShake = 3;
    lastRespawnX = Math.max(70, checkpoint.x - 42);
    playTone("switch");

    if (index === 4) {
      missionComplete = true;
      active = false;
      keyboardEnabled = false;
      clearInputs();
      const finalStats = `Time ${formatTime(elapsedSeconds)} · ${collected.size}/${orbs.length} orbs · ${shields}/${MAX_SHIELDS} shields`;
      document.querySelector("#final-score").textContent = finalStats;
      victoryOverlay.hidden = false;
      addFireworks(checkpoint.x - 20, getGroundY(checkpoint.x) - 80);
      window.setTimeout(() => document.querySelector("#play-again").focus(), 50);
    }
  }

  function refreshGates() {
    gates.forEach((gate, index) => {
      if (activatedGates.has(index) || !gateIsReady(index)) return;
      activatedGates.add(index);
      screenShake = 3;
      addToast(gate.x, getGroundY(gate.x) - 142, `ENERGY GATE ${index + 1} OPEN!`, "#18745d");
      addParticles(gate.x, getGroundY(gate.x) - 75, 28, ["#8df1ca", "#f6d46f", "#fff6cf"], 3.6);
      playTone("switch");
    });
  }

  function clearInputs() {
    inputs.left = false;
    inputs.right = false;
    inputs.jump = false;
    inputs.sprint = false;
    previousJump = false;
    touchButtons.forEach((button) => button.classList.remove("is-held"));
  }

  function respawnAtCheckpoint() {
    player.x = lastRespawnX;
    player.y = getGroundY(player.x + player.width / 2) - player.height;
    player.vx = 0;
    player.vy = 0;
    player.grounded = true;
    player.onBoat = false;
    player.jetFuel = 100;
    shields = MAX_SHIELDS;
    invulnerableUntil = elapsedSeconds + 2.4;
    cameraX = clamp(player.x - 320, 0, WORLD_WIDTH - VIEW_WIDTH);
    clearInputs();
    addToast(player.x + 40, player.y - 20, "Back at the last checkpoint!", "#1b4332");
    addParticles(player.x + 19, player.y + 24, 24, ["#f3c45f", "#dd7453", "#fff0bc"], 3.4);
    screenShake = 3;
    updateHud();
  }

  function takeHit(x, y) {
    if (elapsedSeconds < invulnerableUntil || missionComplete) return;
    shields = Math.max(0, shields - 1);
    invulnerableUntil = elapsedSeconds + 1.8;
    player.x = Math.max(0, player.x - 48);
    player.vy = -5.2;
    player.grounded = false;
    player.onBoat = false;
    screenShake = 3;
    addParticles(x, y, 22, ["#ff914f", "#ffd16e", "#e85e4f", "#fff0bc"], 4, "flame");
    addToast(player.x, player.y - 15, `Shield hit · ${shields} remaining`, "#ad493f");
    playTone("hit");
    if (shields === 0) respawnAtCheckpoint();
    updateHud();
  }

  function collectOrb(index) {
    if (collected.has(index)) return;
    collected.add(index);
    const orb = orbs[index];
    addToast(orb.x, orb.y - 22, `+100 XP · ${orb.label}!`, "#885c13");
    addParticles(orb.x, orb.y, 16, ["#ffe38b", "#f1b84e", "#fff4ca"], 2.8, "spark");
    playTone("orb");
    refreshGates();
  }

  function activateSwitch(plate) {
    if (plate.active) return;
    plate.active = true;
    screenShake = 3;
    addToast(plate.x, 374, `${plate.label} SWITCH ONLINE!`, "#167c6c");
    addParticles(plate.x, 407, 25, ["#8df1ca", "#f4d36a", "#e8fff5"], 3.1);
    playTone("switch");
    refreshGates();
  }

  function updatePhysics() {
    frameNumber += 1;
    elapsedSeconds = Math.max(0, (performance.now() - startedAt) / 1000);
    screenShake = Math.max(0, screenShake - .18);

    const oldBoatX = boat.x;
    boat.previousX = oldBoatX;
    boat.x = boatXAt(elapsedSeconds);
    boat.dx = boat.x - oldBoatX;
    if (player.onBoat) player.x += boat.dx;

    const horizontal = Number(inputs.right) - Number(inputs.left);
    const speed = inputs.sprint ? 5 : 3.8;
    player.vx = horizontal * speed;
    if (horizontal !== 0) player.facing = horizontal;

    const previousX = player.x;
    player.x = clamp(player.x + player.vx, 0, WORLD_WIDTH - player.width);
    for (let index = 0; index < gates.length; index += 1) {
      const gate = gates[index];
      if (activatedGates.has(index)) continue;
      if (player.x + player.width > gate.x && player.x < gate.x + 16) {
        player.x = previousX <= gate.x ? gate.x - player.width : gate.x + 16;
        player.vx = 0;
        if (lastGateMessage !== index || frameNumber % 90 === 0) {
          addToast(gate.x, getGroundY(gate.x) - 146, gateObjective(index), "#773f82");
          lastGateMessage = index;
        }
      }
    }

    const jumpStarted = inputs.jump && !previousJump && player.grounded;
    if (jumpStarted) {
      player.vy = -11.5;
      player.grounded = false;
      player.onBoat = false;
      playTone("jump");
    }

    const boosting = inputs.jump && !player.grounded && player.jetFuel > 0;
    if (boosting) {
      player.vy = Math.max(player.vy - .75, -7.2);
      player.jetFuel = Math.max(0, player.jetFuel - 1.05);
      if (frameNumber % 2 === 0) {
        addParticles(player.x + player.width / 2, player.y + player.height - 2, 2, ["#ff9b43", "#e45b43", "#ffd267"], 3.1, "flame");
      }
    } else if (jumpStarted && frameNumber % 2 === 0) {
      addParticles(player.x + player.width / 2, player.y + player.height - 1, 2, ["#ff9b43", "#e45b43"], 2.6, "flame");
    }

    const previousBottom = player.y + player.height;
    player.vy = Math.min(player.vy + .55, 14);
    player.y += player.vy;
    player.grounded = false;
    player.onBoat = false;

    for (const platform of platforms) {
      const overlaps = player.x + player.width > platform.x && player.x < platform.x + platform.width;
      if (overlaps && player.vy >= 0 && previousBottom <= platform.y + 4 && player.y + player.height >= platform.y) {
        player.y = platform.y - player.height;
        player.vy = 0;
        player.grounded = true;
        break;
      }
    }

    const boatTop = boat.y;
    const onBoatSpan = player.x + player.width > boat.x && player.x < boat.x + boat.width;
    if (onBoatSpan && player.vy >= 0 && previousBottom <= boatTop + 8 && player.y + player.height >= boatTop) {
      player.y = boatTop - player.height;
      player.vy = 0;
      player.grounded = true;
      player.onBoat = true;
    }

    const groundY = getGroundY(player.x + player.width / 2);
    if (groundY < VIEW_HEIGHT + 1 && player.y + player.height >= groundY) {
      player.y = groundY - player.height;
      player.vy = 0;
      player.grounded = true;
    }
    if (player.grounded) player.jetFuel = Math.min(100, player.jetFuel + 2.4);

    springPads.forEach((pad) => {
      const overlaps = player.x + player.width > pad.x - 32 && player.x < pad.x + 32;
      if (overlaps && player.grounded && Math.abs(player.y + player.height - pad.y) <= 8 && !pad.activated) {
        pad.activated = true;
        player.vy = -17;
        player.grounded = false;
        screenShake = 3;
        addToast(pad.x, 355, "SPRING BOOST!", "#238c6a");
        addParticles(pad.x, 414, 24, ["#8df1ca", "#f6d46f", "#fff5d5"], 3.3);
        playTone("switch");
        refreshGates();
      }
    });

    if (player.grounded) {
      floorSwitches.forEach((plate) => {
        const onGround = player.y + player.height >= getGroundY(plate.x) - 8;
        if (onGround && player.x + player.width > plate.x - 24 && player.x < plate.x + 24) activateSwitch(plate);
      });
      const onGround = player.y + player.height >= getGroundY(crownSwitch.x) - 8;
      if (onGround && player.x + player.width > crownSwitch.x - 28 && player.x < crownSwitch.x + 28 && !crownSwitch.active) {
        crownSwitch.active = true;
        screenShake = 3;
        addToast(crownSwitch.x, 354, "GOLDEN CROWN SWITCH!", "#a87318");
        addParticles(crownSwitch.x, 408, 30, ["#fbe27f", "#fff4c4", "#e6a93c"], 3.5);
        playTone("switch");
        refreshGates();
      }
    }

    player.tilt += ((horizontal * .07) - player.tilt) * .14;
    previousJump = inputs.jump;

    for (let index = 0; index < orbs.length; index += 1) {
      if (collected.has(index)) continue;
      const orb = orbs[index];
      const closestX = clamp(orb.x, player.x, player.x + player.width);
      const closestY = clamp(orb.y, player.y, player.y + player.height);
      if (Math.hypot(orb.x - closestX, orb.y - closestY) < 24) collectOrb(index);
    }

    shieldOrbs.forEach((orb) => {
      if (orb.collected) return;
      const closestX = clamp(orb.x, player.x, player.x + player.width);
      const closestY = clamp(orb.y, player.y, player.y + player.height);
      if (Math.hypot(orb.x - closestX, orb.y - closestY) < 27) {
        orb.collected = true;
        shields = Math.min(MAX_SHIELDS, shields + 1);
        addToast(orb.x, orb.y - 20, shields === MAX_SHIELDS ? "Shield charge collected · full!" : "+1 Mark-43 Shield!", "#17785b");
        addParticles(orb.x, orb.y, 22, ["#73e6ae", "#d4ffdc", "#f8f6df"], 3);
        screenShake = 2.2;
        updateHud();
      }
    });

    hazards.forEach((hazard) => {
      hazard.currentX = hazard.x + Math.sin(elapsedSeconds * hazard.rate + hazard.phase) * hazard.range;
      hazard.currentY = hazard.baseY + Math.sin(elapsedSeconds * 2.1 + hazard.phase) * hazard.amp;
      const collision = player.x < hazard.currentX + 27 && player.x + player.width > hazard.currentX - 27 &&
        player.y < hazard.currentY + 24 && player.y + player.height > hazard.currentY - 24;
      if (collision) takeHit(hazard.currentX, hazard.currentY);
    });

    campfires.forEach((campfire) => {
      if (campfire.reached || !player.grounded) return;
      if (player.x + player.width > campfire.x - 24 && player.x < campfire.x + 24) {
        campfire.reached = true;
        lastRespawnX = campfire.x - 32;
        addToast(campfire.x, getGroundY(campfire.x) - 78, `${campfire.label} · CHECKPOINT SAVED`, "#b66d36");
        addParticles(campfire.x, getGroundY(campfire.x) - 28, 20, ["#f08a4d", "#ffd16e", "#fff0bc"], 2.8, "flame");
      }
    });

    if (player.y > VIEW_HEIGHT + 70) takeHit(player.x + player.width / 2, VIEW_HEIGHT - 12);

    for (let index = 0; index < checkpointData.length; index += 1) {
      if (player.x + player.width >= checkpointData[index].x && !reachedCheckpoints.has(index)) {
        addDiscovery(index);
        if (missionComplete) break;
      }
    }

    particles.forEach((particle) => {
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.vy += particle.kind === "flame" ? .045 : .09;
      particle.life -= 1 / 60;
    });
    for (let index = particles.length - 1; index >= 0; index -= 1) {
      if (particles[index].life <= 0) particles.splice(index, 1);
    }
    toasts.forEach((toast) => {
      toast.y -= .62;
      toast.life -= 1 / 60;
    });
    for (let index = toasts.length - 1; index >= 0; index -= 1) {
      if (toasts[index].life <= 0) toasts.splice(index, 1);
    }
    fireworks.forEach((particle) => {
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.vy += .055;
      particle.life -= 1 / 60;
    });
    for (let index = fireworks.length - 1; index >= 0; index -= 1) {
      if (fireworks[index].life <= 0) fireworks.splice(index, 1);
    }

    refreshGates();
    cameraX = clamp(player.x - 320, 0, WORLD_WIDTH - VIEW_WIDTH);
    if (frameNumber - lastHudFrame >= 6) {
      updateHud();
      lastHudFrame = frameNumber;
    }
  }

  function drawGradientSky() {
    context.clearRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    biomes.forEach((biome) => {
      const left = Math.max(cameraX, biome.start);
      const right = Math.min(cameraX + VIEW_WIDTH, biome.end);
      if (right <= left) return;
      const gradient = context.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
      biome.sky.forEach((color, index) => gradient.addColorStop(index / (biome.sky.length - 1), color));
      context.fillStyle = gradient;
      context.fillRect(left - cameraX, 0, right - left + 1, VIEW_HEIGHT);
    });
  }

  function drawCelestialBodies(time) {
    const bodies = [
      { x: 300, y: 104, color: "#ffe092", radius: 34, glow: "#ffb35a" },
      { x: 2840, y: 94, color: "#fff2bc", radius: 27, glow: "#ffe398" },
      { x: 3990, y: 82, color: "#fff0df", radius: 25, glow: "#c5b7ff" },
      { x: 5660, y: 92, color: "#fff0dc", radius: 24, glow: "#f4bca7" },
      { x: 7660, y: 76, color: "#f2fbff", radius: 27, glow: "#b1d9ff" }
    ];
    bodies.forEach((body) => {
      const x = body.x - cameraX * .24;
      if (x < -100 || x > VIEW_WIDTH + 100) return;
      const glow = context.createRadialGradient(x, body.y, 2, x, body.y, body.radius * 2.8);
      glow.addColorStop(0, `${body.glow}88`);
      glow.addColorStop(1, `${body.glow}00`);
      context.fillStyle = glow;
      context.beginPath();
      context.arc(x, body.y, body.radius * 2.8, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = body.color;
      context.beginPath();
      context.arc(x, body.y, body.radius + Math.sin(time * .8) * 1.2, 0, Math.PI * 2);
      context.fill();
    });
  }

  function drawCloud(x, y, scale = 1, alpha = .62, color = "#fffdf7") {
    context.save();
    context.globalAlpha = alpha;
    context.fillStyle = color;
    context.beginPath();
    context.ellipse(x, y, 38 * scale, 13 * scale, 0, 0, Math.PI * 2);
    context.ellipse(x - 23 * scale, y + 3 * scale, 19 * scale, 10 * scale, 0, 0, Math.PI * 2);
    context.ellipse(x + 21 * scale, y + 2 * scale, 22 * scale, 11 * scale, 0, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }

  function drawClouds(time) {
    for (let index = 0; index < 32; index += 1) {
      const worldX = index * 300 + 100;
      const x = worldX - cameraX * .27 + time * 10 * (index % 2 ? 1 : -.6);
      if (x < -110 || x > VIEW_WIDTH + 110) continue;
      const biomeIndex = biomeAt(worldX);
      const color = biomeIndex >= 2 ? "#e5ddf3" : "#fff8e6";
      drawCloud(x, 58 + (index * 47) % 150 + Math.sin(time * .45 + index) * 5, .45 + (index % 3) * .15, biomeIndex >= 2 ? .18 : .5, color);
    }
  }

  function drawStars(time) {
    biomes.slice(2).forEach((biome, biomeIndex) => {
      for (let index = 0; index < 48; index += 1) {
        const worldX = biome.start + ((index * 137 + 51) % (biome.end - biome.start));
        const x = worldX - cameraX * .54;
        if (x < -3 || x > VIEW_WIDTH + 3) continue;
        const y = 18 + ((index * 73 + biomeIndex * 21) % 220);
        const alpha = .28 + (Math.sin(time * 2.2 + index * 1.7) + 1) * .31;
        context.fillStyle = `rgba(255,249,224,${alpha})`;
        context.beginPath();
        context.arc(x, y, index % 8 === 0 ? 1.8 : 1.1, 0, Math.PI * 2);
        context.fill();
      }
    });
  }

  function drawParallaxHills(factor, baseY, color, amplitude, spacing) {
    context.fillStyle = color;
    context.beginPath();
    context.moveTo(0, VIEW_HEIGHT);
    const start = Math.floor((cameraX * factor) / spacing) - 2;
    const end = start + Math.ceil(VIEW_WIDTH / spacing) + 4;
    for (let index = start; index <= end; index += 1) {
      const worldX = index * spacing;
      const screenX = worldX - cameraX * factor;
      const hillY = baseY - Math.sin(index * 1.73) * amplitude - Math.cos(index * .62) * amplitude * .38;
      context.lineTo(screenX, hillY);
    }
    context.lineTo(VIEW_WIDTH, VIEW_HEIGHT);
    context.closePath();
    context.fill();
  }

  function drawDistantLand(time) {
    const zone = biomeAt(cameraX + VIEW_WIDTH / 2);
    if (zone < 2) {
      drawParallaxHills(.14, 340, "rgba(61,104,75,.38)", 35, 205);
      drawParallaxHills(.24, 386, "rgba(54,104,73,.48)", 25, 165);
    } else {
      drawParallaxHills(.17, 366, "rgba(20,35,55,.52)", 44, 230);
      drawParallaxHills(.3, 409, "rgba(27,42,58,.68)", 27, 170);
    }
    if (cameraX + VIEW_WIDTH > 6200) drawSnowPeaks();
    drawClouds(time);
    drawCelestialBodies(time);
    drawStars(time);
  }

  function drawSnowPeaks() {
    for (let index = 0; index < 10; index += 1) {
      const worldX = 6540 + index * 210;
      const x = worldX - cameraX * .42;
      if (x < -180 || x > VIEW_WIDTH + 180) continue;
      const peakY = 78 + (index % 4) * 25;
      context.fillStyle = index % 2 ? "rgba(197,218,229,.48)" : "rgba(236,245,247,.7)";
      context.beginPath();
      context.moveTo(x - 150, 445);
      context.lineTo(x, peakY);
      context.lineTo(x + 165, 445);
      context.closePath();
      context.fill();
      context.fillStyle = "rgba(255,255,255,.9)";
      context.beginPath();
      context.moveTo(x - 39, peakY + 62);
      context.lineTo(x, peakY);
      context.lineTo(x + 45, peakY + 59);
      context.lineTo(x + 11, peakY + 48);
      context.lineTo(x - 8, peakY + 72);
      context.closePath();
      context.fill();
    }
  }

  function drawWater(time) {
    const bayLeft = Math.max(cameraX, 620);
    const bayRight = Math.min(cameraX + VIEW_WIDTH, 1180);
    if (bayRight > bayLeft) {
      const gradient = context.createLinearGradient(0, 370, 0, VIEW_HEIGHT);
      gradient.addColorStop(0, "#62afbd");
      gradient.addColorStop(1, "#287d9b");
      context.fillStyle = gradient;
      context.fillRect(bayLeft - cameraX, 365, bayRight - bayLeft, VIEW_HEIGHT - 365);
      drawWaves(bayLeft, bayRight, 374, time, "#d5f3e7");
    }

    const bridgeLeft = Math.max(cameraX, 5100);
    const bridgeRight = Math.min(cameraX + VIEW_WIDTH, 6500);
    if (bridgeRight > bridgeLeft) {
      const gradient = context.createLinearGradient(0, 415, 0, VIEW_HEIGHT);
      gradient.addColorStop(0, "#4a728c");
      gradient.addColorStop(1, "#243a61");
      context.fillStyle = gradient;
      context.fillRect(bridgeLeft - cameraX, 408, bridgeRight - bridgeLeft, VIEW_HEIGHT - 408);
      drawWaves(bridgeLeft, bridgeRight, 430, time, "#b8d5ef");
    }
  }

  function drawWaves(left, right, baseY, time, color) {
    for (let row = 0; row < 7; row += 1) {
      context.beginPath();
      for (let x = left; x <= right; x += 18) {
        const waveY = baseY + row * 14 + Math.sin(x * .026 + time * 2.6 + row) * 3.2;
        if (x === left) context.moveTo(x - cameraX, waveY);
        else context.lineTo(x - cameraX, waveY);
      }
      context.strokeStyle = `${color}${row % 2 ? "86" : "bb"}`;
      context.lineWidth = row % 3 === 0 ? 2 : 1;
      context.stroke();
    }
  }

  function drawTrees(time) {
    const first = Math.floor(cameraX / 150) - 2;
    const last = Math.ceil((cameraX + VIEW_WIDTH) / 150) + 2;
    for (let index = first; index <= last; index += 1) {
      const x = index * 150 + 85;
      const zone = biomeAt(x);
      if (zone > 1 || (x > 615 && x < 1185)) continue;
      const y = getGroundY(x);
      if (y > 430) continue;
      const sway = Math.sin(time * 1.6 + index) * 3;
      const screenX = x - cameraX;
      context.fillStyle = "#735339";
      context.fillRect(screenX - 3, y - 46, 7, 46);
      context.fillStyle = zone === 0 ? "#426b4c" : "#3c7857";
      context.beginPath();
      context.arc(screenX + sway, y - 55, 18, 0, Math.PI * 2);
      context.arc(screenX - 12 + sway, y - 46, 13, 0, Math.PI * 2);
      context.arc(screenX + 12 + sway, y - 46, 13, 0, Math.PI * 2);
      context.fill();
    }
  }

  function drawCampusAndCity() {
    const campus = [
      { x: 1650, w: 150, h: 130, label: "ADA CS", color: "#eee6d4" },
      { x: 1840, w: 125, h: 98, label: "SITE 1101", color: "#d4e4dd" },
      { x: 2150, w: 150, h: 115, label: "ADA", color: "#e8e4d8" },
      { x: 2520, w: 138, h: 100, label: "ROBOTICS", color: "#d8e6df" },
      { x: 2790, w: 150, h: 140, label: "CODE LAB", color: "#eee8d8" }
    ];
    campus.forEach((building) => {
      const x = building.x - cameraX * .84;
      if (x > VIEW_WIDTH || x + building.w < -12) return;
      const y = 420 - building.h;
      context.fillStyle = "rgba(33,63,59,.18)";
      context.fillRect(x + 8, y + 8, building.w, building.h);
      context.fillStyle = building.color;
      context.fillRect(x, y, building.w, building.h);
      context.fillStyle = "#8aac9c";
      context.fillRect(x + 12, y - 10, building.w - 24, 10);
      context.fillStyle = "#547a72";
      for (let row = 0; row < 3; row += 1) {
        for (let col = 0; col < Math.floor(building.w / 30); col += 1) context.fillRect(x + 14 + col * 27, y + 17 + row * 25, 12, 12);
      }
      context.fillStyle = "#294e48";
      context.font = "600 11px 'Plus Jakarta Sans', sans-serif";
      context.fillText(building.label, x + 12, y + building.h - 12);
    });

    const towers = [
      { x: 3290, w: 105, h: 165, label: "Hope-AI", color: "#1d3155" },
      { x: 3445, w: 120, h: 215, label: "Esifaris", color: "#27355d" },
      { x: 3620, w: 112, h: 145, label: "KinetixHand", color: "#1b3c58" },
      { x: 3790, w: 130, h: 195, label: "NationForge", color: "#2c3157" },
      { x: 3990, w: 120, h: 176, label: "AI STUDIO", color: "#21425c" },
      { x: 4205, w: 115, h: 222, label: "HOPE LAB", color: "#292f56" },
      { x: 4400, w: 130, h: 170, label: "IDEAS", color: "#1a3e57" },
      { x: 4610, w: 115, h: 210, label: "BUILD", color: "#30335b" },
      { x: 4800, w: 110, h: 155, label: "LAUNCH", color: "#214454" }
    ];
    towers.forEach((tower, index) => {
      const x = tower.x - cameraX * .84;
      if (x > VIEW_WIDTH || x + tower.w < -12) return;
      const y = 420 - tower.h;
      context.fillStyle = tower.color;
      context.fillRect(x, y, tower.w, tower.h);
      context.fillStyle = "rgba(255,207,129,.8)";
      for (let row = 0; row < Math.floor(tower.h / 27); row += 1) {
        for (let col = 0; col < 3; col += 1) {
          const lit = (row * 3 + col + index) % 4 !== 0;
          context.fillStyle = lit ? "rgba(255,213,137,.84)" : "rgba(112,164,205,.27)";
          context.fillRect(x + 12 + col * 31, y + 18 + row * 25, 13, 9);
        }
      }
      context.shadowColor = "#70e5df";
      context.shadowBlur = 12;
      context.fillStyle = "#b8f5e8";
      context.font = "700 10px 'Plus Jakarta Sans', sans-serif";
      context.fillText(tower.label, x + 8, y + 12);
      context.shadowBlur = 0;
      context.strokeStyle = "rgba(113,233,226,.5)";
      context.lineWidth = 2;
      context.strokeRect(x - 2, y - 4, tower.w + 4, 3);
    });
  }

  function drawGround() {
    biomes.forEach((biome, index) => {
      const left = Math.max(cameraX, biome.start);
      const right = Math.min(cameraX + VIEW_WIDTH, biome.end);
      if (right <= left || index === 3) return;
      const screenLeft = left - cameraX;
      const screenRight = right - cameraX;
      context.beginPath();
      context.moveTo(screenLeft, getGroundY(left));
      for (let x = left + 12; x < right; x += 12) context.lineTo(x - cameraX, getGroundY(x));
      context.lineTo(screenRight, getGroundY(right));
      context.lineTo(screenRight, VIEW_HEIGHT);
      context.lineTo(screenLeft, VIEW_HEIGHT);
      context.closePath();
      context.fillStyle = biome.ground;
      context.fill();
      context.beginPath();
      context.moveTo(screenLeft, getGroundY(left));
      for (let x = left + 12; x < right; x += 12) context.lineTo(x - cameraX, getGroundY(x));
      context.lineTo(screenRight, getGroundY(right));
      context.strokeStyle = index === 4 ? "#fff" : "#416b4d";
      context.lineWidth = 3;
      context.stroke();
    });

    drawChessBridge();
    drawGrass();
    drawSnowRidges();
  }

  function drawChessBridge() {
    const left = Math.max(cameraX, 5100);
    const right = Math.min(cameraX + VIEW_WIDTH, 6500);
    for (let x = Math.floor(left / 44) * 44; x < right; x += 44) {
      const screenX = x - cameraX;
      const cell = Math.floor(x / 44);
      context.fillStyle = cell % 2 ? "#e8e4d7" : "#313c54";
      context.fillRect(screenX, 420, 44, 22);
      context.fillStyle = cell % 2 ? "rgba(255,255,255,.65)" : "rgba(174,199,230,.38)";
      context.fillRect(screenX, 420, 44, 3);
    }
    if (right > left) {
      context.fillStyle = "#6e8198";
      context.fillRect(left - cameraX, 442, right - left, 6);
    }
  }

  function drawGrass() {
    const first = Math.floor(cameraX / 30) - 2;
    const last = Math.ceil((cameraX + VIEW_WIDTH) / 30) + 2;
    for (let index = first; index <= last; index += 1) {
      const x = index * 30 + 9;
      const zone = biomeAt(x);
      if (zone > 2 || (x > 620 && x < 1180)) continue;
      const y = getGroundY(x);
      if (y > 430) continue;
      const screenX = x - cameraX;
      const sway = Math.sin(visualTime * 2.3 + x * .03) * 3;
      context.strokeStyle = zone === 2 ? "rgba(108,186,133,.78)" : "rgba(52,104,58,.76)";
      context.lineWidth = 1.5;
      context.beginPath();
      context.moveTo(screenX, y - 1);
      context.quadraticCurveTo(screenX + sway, y - 8 - (index % 3) * 2, screenX + sway * 1.5, y - 13 - (index % 3) * 2);
      context.stroke();
    }
  }

  function drawSnowRidges() {
    const first = Math.floor(Math.max(cameraX, 6500) / 95) - 1;
    const last = Math.ceil(Math.min(cameraX + VIEW_WIDTH, WORLD_WIDTH) / 95) + 1;
    for (let index = first; index <= last; index += 1) {
      const x = index * 95 + 32;
      const y = getGroundY(x);
      if (y >= VIEW_HEIGHT) continue;
      const screenX = x - cameraX;
      context.fillStyle = "rgba(255,255,255,.88)";
      context.beginPath();
      context.moveTo(screenX - 19, y + 4);
      context.lineTo(screenX, y - 7);
      context.lineTo(screenX + 25, y + 4);
      context.closePath();
      context.fill();
    }
  }

  function drawPlatforms(time) {
    platforms.forEach((platform) => {
      const x = platform.x - cameraX;
      if (x + platform.width < -5 || x > VIEW_WIDTH + 5) return;
      if (platform.mountain) {
        context.fillStyle = "#8898a0";
        context.beginPath();
        context.moveTo(x, platform.y + 14);
        context.lineTo(x + 16, platform.y);
        context.lineTo(x + platform.width - 6, platform.y);
        context.lineTo(x + platform.width, platform.y + 18);
        context.closePath();
        context.fill();
        context.fillStyle = "#f5fbfb";
        context.fillRect(x + 12, platform.y, platform.width - 25, 5);
      } else {
        context.fillStyle = "rgba(26,52,61,.38)";
        roundedRectPath(context, x + 2, platform.y + 5, platform.width, 13, 5);
        context.fill();
        context.fillStyle = "#f8f3df";
        roundedRectPath(context, x, platform.y, platform.width, 12, 5);
        context.fill();
        context.fillStyle = "#98bf86";
        context.fillRect(x + 8, platform.y + 9, Math.max(0, platform.width - 16), 4);
        context.fillStyle = "rgba(255,255,255,.8)";
        context.fillRect(x + 10, platform.y + 2, Math.max(0, platform.width - 20), 2);
      }
    });

    orbs.forEach((orb, index) => {
      if (collected.has(index)) return;
      const x = orb.x - cameraX;
      if (x < -32 || x > VIEW_WIDTH + 32) return;
      const y = orb.y + Math.sin(time * 3 + index) * 4;
      const hue = orb.zone >= 2 ? "105,233,221" : "255,202,91";
      const glow = context.createRadialGradient(x, y, 2, x, y, 24);
      glow.addColorStop(0, `rgba(${hue},.8)`);
      glow.addColorStop(1, `rgba(${hue},0)`);
      context.fillStyle = glow;
      context.beginPath();
      context.arc(x, y, 24, 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = `rgba(${hue},.82)`;
      context.lineWidth = 1.5;
      context.beginPath();
      context.arc(x, y, 12 + Math.sin(time * 4 + index) * 2, 0, Math.PI * 2);
      context.stroke();
      context.fillStyle = orb.zone >= 2 ? "#b9fff0" : "#ffe28a";
      context.beginPath();
      context.arc(x, y, 7, 0, Math.PI * 2);
      context.fill();
    });

    shieldOrbs.forEach((orb) => {
      if (orb.collected) return;
      const x = orb.x - cameraX;
      const y = orb.y + Math.sin(time * 2.6) * 4;
      if (x < -30 || x > VIEW_WIDTH + 30) return;
      context.shadowColor = "#68e5a1";
      context.shadowBlur = 18;
      context.fillStyle = "#69d99a";
      context.beginPath();
      context.arc(x, y, 10, 0, Math.PI * 2);
      context.fill();
      context.shadowBlur = 0;
      context.fillStyle = "#effff1";
      context.font = "700 11px 'Plus Jakarta Sans', sans-serif";
      context.textAlign = "center";
      context.fillText("+", x, y + 4);
      context.textAlign = "start";
    });
  }

  function drawBoat(time) {
    const x = boat.x - cameraX;
    if (x < -220 || x > VIEW_WIDTH + 220) return;
    const y = boat.y + Math.sin(time * 2.2) * 4;
    context.save();
    context.translate(x, y);
    context.shadowColor = "#82ecdd";
    context.shadowBlur = 13;
    context.fillStyle = "#1c5867";
    context.beginPath();
    context.moveTo(-boat.width / 2, 0);
    context.lineTo(boat.width / 2, 0);
    context.lineTo(boat.width / 2 - 22, 18);
    context.lineTo(-boat.width / 2 + 19, 18);
    context.closePath();
    context.fill();
    context.shadowBlur = 0;
    context.fillStyle = "#f7f1df";
    context.fillRect(-34, -26, 68, 25);
    context.fillStyle = "#9bd5d3";
    context.fillRect(-26, -21, 12, 11);
    context.fillRect(-7, -21, 12, 11);
    context.fillStyle = "#b14e48";
    context.fillRect(15, -20, 12, 19);
    context.fillStyle = "#fff0c8";
    context.font = "700 9px 'JetBrains Mono', monospace";
    context.textAlign = "center";
    context.fillText("FHN KATER", 0, 12);
    context.restore();
  }

  function drawSwitches(time) {
    springPads.forEach((pad) => {
      const x = pad.x - cameraX;
      const pulse = 1 + Math.sin(time * 5 + pad.phase) * .14;
      context.fillStyle = pad.activated ? "rgba(123,231,173,.34)" : "rgba(96,196,154,.25)";
      context.beginPath();
      context.ellipse(x, pad.y - 2, 28 * pulse, 10 * pulse, 0, 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = pad.activated ? "#aaffc8" : "#59bb91";
      context.lineWidth = 3;
      context.beginPath();
      context.ellipse(x, pad.y - 3, 20 * pulse, 7 * pulse, 0, 0, Math.PI * 2);
      context.stroke();
      context.fillStyle = "#eaffef";
      context.font = "700 8px 'JetBrains Mono', monospace";
      context.textAlign = "center";
      context.fillText(pad.activated ? "BOOST" : "SPRING", x, pad.y - 18);
    });

    floorSwitches.forEach((plate) => {
      const x = plate.x - cameraX;
      const glow = plate.active ? "#77f2d1" : "#55bfd0";
      context.shadowColor = glow;
      context.shadowBlur = plate.active ? 20 : 10;
      context.fillStyle = plate.active ? "rgba(90,255,206,.82)" : "rgba(74,203,218,.56)";
      roundedRectPath(context, x - 24, 408, 48, 12, 5);
      context.fill();
      context.shadowBlur = 0;
      context.fillStyle = "#eafff8";
      context.font = "700 7px 'JetBrains Mono', monospace";
      context.textAlign = "center";
      context.fillText(plate.active ? "ON" : plate.label, x, 402);
    });

    const crownX = crownSwitch.x - cameraX;
    context.save();
    context.shadowColor = "#ffd76a";
    context.shadowBlur = crownSwitch.active ? 26 : 15;
    context.fillStyle = crownSwitch.active ? "#fff0a5" : "#dfb54d";
    context.beginPath();
    context.moveTo(crownX - 19, 405);
    context.lineTo(crownX - 15, 384);
    context.lineTo(crownX - 4, 394);
    context.lineTo(crownX, 379);
    context.lineTo(crownX + 6, 394);
    context.lineTo(crownX + 18, 384);
    context.lineTo(crownX + 19, 405);
    context.closePath();
    context.fill();
    context.restore();
    context.fillStyle = "#fff4cf";
    context.font = "700 8px 'JetBrains Mono', monospace";
    context.textAlign = "center";
    context.fillText(crownSwitch.active ? "CROWN LIT" : "CROWN SWITCH", crownX, 372);
    context.textAlign = "start";
  }

  function drawGates() {
    gates.forEach((gate, index) => {
      const x = gate.x - cameraX;
      if (x < -100 || x > VIEW_WIDTH + 100) return;
      const ground = getGroundY(gate.x);
      const open = activatedGates.has(index);
      context.save();
      context.shadowColor = open ? "#8fffd0" : "#d274e3";
      context.shadowBlur = open ? 22 : 15;
      context.strokeStyle = open ? "#91f1c5" : "#cf7ce0";
      context.lineWidth = 5;
      context.beginPath();
      context.moveTo(x, ground);
      context.lineTo(x, ground - 128);
      context.stroke();
      context.lineWidth = 2;
      context.strokeStyle = open ? "rgba(222,255,235,.9)" : "rgba(255,230,255,.88)";
      context.beginPath();
      context.moveTo(x - 13, ground - 5);
      context.lineTo(x - 13, ground - 122);
      context.moveTo(x + 13, ground - 5);
      context.lineTo(x + 13, ground - 122);
      context.stroke();
      context.restore();
      context.fillStyle = open ? "#164d3d" : "#542c5e";
      context.font = "700 10px 'JetBrains Mono', monospace";
      context.textAlign = "center";
      context.fillText(open ? `GATE ${index + 1} OPEN` : `GATE ${index + 1} LOCKED`, x, ground - 147);
      if (!open) {
        context.font = "600 8px 'JetBrains Mono', monospace";
        context.fillText(index === 0 ? "COLLECT 3 ZONE ORBS" : gateObjective(index).toUpperCase(), x, ground - 134);
      }
    });
    context.textAlign = "start";
  }

  function drawCampfires(time) {
    campfires.forEach((campfire) => {
      const x = campfire.x - cameraX;
      const y = getGroundY(campfire.x);
      if (x < -60 || x > VIEW_WIDTH + 60) return;
      context.fillStyle = "#66564b";
      context.beginPath();
      context.ellipse(x, y - 2, 19, 6, 0, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = "#764d38";
      context.beginPath();
      context.moveTo(x - 14, y - 4);
      context.lineTo(x + 13, y - 9);
      context.lineTo(x + 11, y - 3);
      context.lineTo(x - 11, y + 1);
      context.fill();
      context.shadowColor = "#ff884d";
      context.shadowBlur = 14 + Math.sin(time * 8) * 4;
      context.fillStyle = "#ff9a4f";
      context.beginPath();
      context.moveTo(x, y - 8);
      context.quadraticCurveTo(x - 14, y - 27, x, y - 42 - Math.sin(time * 6) * 3);
      context.quadraticCurveTo(x + 14, y - 24, x, y - 8);
      context.fill();
      context.shadowBlur = 0;
      context.fillStyle = "#ffe99b";
      context.beginPath();
      context.arc(x, y - 15, 4, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = campfire.reached ? "#fff1c8" : "#dfe6e9";
      context.font = "700 8px 'JetBrains Mono', monospace";
      context.textAlign = "center";
      context.fillText(campfire.reached ? "SAVED" : campfire.label, x, y - 50);
    });
    context.textAlign = "start";
  }

  function drawCheckpointFlags() {
    checkpointData.forEach((checkpoint, index) => {
      const x = checkpoint.x - cameraX;
      if (x < -35 || x > VIEW_WIDTH + 35) return;
      const y = getGroundY(checkpoint.x);
      context.strokeStyle = reachedCheckpoints.has(index) ? "#1b704e" : "rgba(255,249,224,.9)";
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(x, y);
      context.lineTo(x, y - 49);
      context.stroke();
      context.fillStyle = reachedCheckpoints.has(index) ? "#61cd91" : "#fff2c9";
      context.beginPath();
      context.moveTo(x + 1, y - 48);
      context.lineTo(x + 29, y - 40);
      context.lineTo(x + 1, y - 32);
      context.closePath();
      context.fill();
      context.fillStyle = "#fff9e3";
      context.font = "600 8px 'JetBrains Mono', monospace";
      context.fillText(checkpoint.note, x - 27, y - 57);
    });
    const flagX = 8020 - cameraX;
    const flagY = getGroundY(8020);
    context.strokeStyle = "#f4ca67";
    context.lineWidth = 4;
    context.beginPath();
    context.moveTo(flagX, flagY);
    context.lineTo(flagX, flagY - 86);
    context.stroke();
    context.fillStyle = "#e95e55";
    context.beginPath();
    context.moveTo(flagX + 2, flagY - 84);
    context.lineTo(flagX + 54, flagY - 68);
    context.lineTo(flagX + 2, flagY - 52);
    context.closePath();
    context.fill();
    context.fillStyle = "#fff8df";
    context.font = "700 9px 'JetBrains Mono', monospace";
    context.fillText("SUMMIT", flagX - 17, flagY - 96);
  }

  function drawHazards(time) {
    hazards.forEach((hazard) => {
      const x = hazard.currentX - cameraX;
      const y = hazard.currentY;
      if (x < -55 || x > VIEW_WIDTH + 55) return;
      context.save();
      context.translate(x, y);
      if (hazard.kind === "rook" || hazard.kind === "knight") {
        context.shadowColor = "#ef7981";
        context.shadowBlur = 13;
        context.fillStyle = "rgba(27,34,54,.9)";
        context.font = hazard.kind === "rook" ? "46px Georgia, serif" : "48px Georgia, serif";
        context.textAlign = "center";
        context.fillText(hazard.kind === "rook" ? "♜" : "♞", 0, 12 + Math.sin(time * 2 + hazard.phase) * 2);
        context.strokeStyle = "rgba(243,111,125,.78)";
        context.lineWidth = 1.5;
        context.beginPath();
        context.ellipse(0, 14, 27, 6, 0, 0, Math.PI * 2);
        context.stroke();
      } else if (hazard.kind === "spark") {
        context.shadowColor = "#ff583f";
        context.shadowBlur = 17;
        context.fillStyle = "#ff6d4e";
        context.beginPath();
        context.arc(0, 0, 12, 0, Math.PI * 2);
        context.fill();
        context.fillStyle = "#ffe693";
        context.beginPath();
        context.arc(-3, -3, 4, 0, Math.PI * 2);
        context.fill();
        context.fillStyle = "#e43d50";
        context.beginPath();
        context.moveTo(-17, 8);
        context.lineTo(-31, 14 + Math.sin(time * 14) * 4);
        context.lineTo(-15, 16);
        context.fill();
      } else {
        context.shadowColor = "#ff536d";
        context.shadowBlur = 16;
        context.fillStyle = "#df5465";
        roundedRectPath(context, -21, -10, 42, 20, 8);
        context.fill();
        context.fillStyle = "#ffe0a2";
        context.fillRect(-7, -4, 14, 8);
        context.strokeStyle = "#ff8590";
        context.lineWidth = 2;
        [-1, 1].forEach((side) => {
          context.beginPath();
          context.moveTo(side * 14, -2);
          context.lineTo(side * 27, -13);
          context.stroke();
          context.beginPath();
          context.ellipse(side * 29, -14, 8, 2, 0, 0, Math.PI * 2);
          context.stroke();
        });
      }
      context.restore();
    });
  }

  function drawPlayer() {
    const x = player.x - cameraX + player.width / 2;
    const y = player.y + player.height / 2;
    const radius = 24;
    const flashing = elapsedSeconds < invulnerableUntil && Math.floor(elapsedSeconds * 12) % 2 === 0;
    if (flashing) return;
    context.save();
    context.translate(x, y);
    context.rotate(player.tilt);
    context.shadowColor = "#ffc74f";
    context.shadowBlur = 20;
    context.beginPath();
    context.arc(0, 0, radius + 4, 0, Math.PI * 2);
    context.fillStyle = "rgba(255,199,79,.45)";
    context.fill();
    context.shadowColor = "#e74f50";
    context.shadowBlur = 12;
    context.lineWidth = 4;
    context.strokeStyle = "#ef5b4b";
    context.stroke();
    context.shadowBlur = 0;
    context.beginPath();
    context.arc(0, 0, radius + 1, 0, Math.PI * 2);
    context.fillStyle = "#fffdf7";
    context.fill();
    context.save();
    context.beginPath();
    context.arc(0, 0, radius - 2, 0, Math.PI * 2);
    context.clip();
    if (avatarImage.complete && avatarImage.naturalWidth > 0) {
      const side = Math.min(avatarImage.naturalWidth, avatarImage.naturalHeight);
      const sourceX = (avatarImage.naturalWidth - side) / 2;
      context.drawImage(avatarImage, sourceX, 0, side, side, -radius + 2, -radius + 2, (radius - 2) * 2, (radius - 2) * 2);
    } else {
      context.fillStyle = "#d8e2d4";
      context.fillRect(-radius, -radius, radius * 2, radius * 2);
      context.fillStyle = "#1b4332";
      context.font = "600 15px 'Plus Jakarta Sans', sans-serif";
      context.textAlign = "center";
      context.fillText("UM", 0, 5);
    }
    context.restore();
    context.lineWidth = 3;
    context.strokeStyle = "#ffd46e";
    context.beginPath();
    context.arc(0, 0, radius - 1, 0, Math.PI * 2);
    context.stroke();
    context.strokeStyle = "#b83c48";
    context.lineWidth = 2;
    context.beginPath();
    context.arc(0, 0, radius - 4, -.7, .62);
    context.stroke();
    context.restore();
  }

  function drawParticles() {
    particles.forEach((particle) => {
      context.globalAlpha = clamp(particle.life / particle.maxLife, 0, 1);
      context.fillStyle = particle.color;
      if (particle.kind === "flame") {
        context.beginPath();
        context.moveTo(particle.x - cameraX, particle.y + particle.size * 1.4);
        context.lineTo(particle.x - cameraX - particle.size * .7, particle.y - particle.size);
        context.lineTo(particle.x - cameraX + particle.size * .7, particle.y - particle.size);
        context.closePath();
        context.fill();
      } else {
        context.beginPath();
        context.arc(particle.x - cameraX, particle.y, particle.size, 0, Math.PI * 2);
        context.fill();
      }
    });
    context.globalAlpha = 1;
    fireworks.forEach((particle) => {
      context.globalAlpha = clamp(particle.life / particle.maxLife, 0, 1);
      context.fillStyle = particle.color;
      context.save();
      context.translate(particle.x - cameraX, particle.y);
      context.rotate(particle.life * 5);
      context.fillRect(-particle.size, -particle.size / 2, particle.size * 2, particle.size);
      context.restore();
    });
    context.globalAlpha = 1;
  }

  function drawToasts() {
    toasts.forEach((toast) => {
      const x = toast.x - cameraX;
      if (x < -240 || x > VIEW_WIDTH + 240) return;
      context.globalAlpha = clamp(toast.life / toast.maxLife, 0, 1);
      context.textAlign = "center";
      context.font = "700 13px 'JetBrains Mono', monospace";
      context.lineWidth = 3;
      context.strokeStyle = "rgba(255,253,247,.95)";
      context.strokeText(toast.text, x, toast.y);
      context.fillStyle = toast.color;
      context.fillText(toast.text, x, toast.y);
    });
    context.globalAlpha = 1;
    context.textAlign = "start";
  }

  function drawGame(time) {
    visualTime = time;
    context.save();
    if (screenShake > 0) {
      context.translate(Math.sin(time * 95) * screenShake, Math.cos(time * 88) * screenShake);
    }
    drawGradientSky();
    drawDistantLand(time);
    drawWater(time);
    drawCampusAndCity();
    drawTrees(time);
    drawGround();
    drawPlatforms(time);
    drawBoat(time);
    drawSwitches(time);
    drawGates();
    drawCampfires(time);
    drawCheckpointFlags();
    drawHazards(time);
    drawPlayer();
    drawParticles();
    drawToasts();
    context.restore();
  }

  function frame(timestamp) {
    if (!lastTimestamp) lastTimestamp = timestamp;
    const delta = Math.min(timestamp - lastTimestamp, 100);
    lastTimestamp = timestamp;
    visualTime = timestamp / 1000;
    if (active && !missionComplete) {
      accumulator += delta;
      while (accumulator >= FIXED_STEP) {
        updatePhysics();
        accumulator -= FIXED_STEP;
      }
    } else {
      accumulator = 0;
      screenShake = Math.max(0, screenShake - .18);
      fireworks.forEach((particle) => {
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.vy += .055;
        particle.life -= 1 / 60;
      });
      for (let index = fireworks.length - 1; index >= 0; index -= 1) {
        if (fireworks[index].life <= 0) fireworks.splice(index, 1);
      }
    }
    drawGame(timestamp / 1000);
    window.requestAnimationFrame(frame);
  }

  function startMission() {
    if (missionComplete) return;
    active = true;
    keyboardEnabled = true;
    startedAt = performance.now() - elapsedSeconds * 1000;
    startOverlay.hidden = true;
    touchButtons.forEach((button) => { button.disabled = false; });
    canvas.focus({ preventScroll: true });
  }

  function releaseKeyboard() {
    keyboardEnabled = false;
    clearInputs();
  }

  function resetMission() {
    active = false;
    keyboardEnabled = false;
    missionComplete = false;
    cameraX = 0;
    accumulator = 0;
    lastTimestamp = 0;
    frameNumber = 0;
    lastHudFrame = 0;
    player.x = 90;
    player.y = 372;
    player.vx = 0;
    player.vy = 0;
    player.grounded = false;
    player.onBoat = false;
    player.facing = 1;
    player.jetFuel = 100;
    player.tilt = 0;
    elapsedSeconds = 0;
    startedAt = 0;
    invulnerableUntil = 0;
    previousJump = false;
    shields = MAX_SHIELDS;
    screenShake = 0;
    lastRespawnX = 70;
    lastGateMessage = -1;
    boat.x = boatXAt(0);
    boat.previousX = boat.x;
    boat.dx = 0;
    collected.clear();
    reachedCheckpoints.clear();
    activatedGates.clear();
    springPads.forEach((pad) => { pad.activated = false; });
    floorSwitches.forEach((plate) => { plate.active = false; });
    crownSwitch.active = false;
    campfires.forEach((campfire) => { campfire.reached = false; });
    shieldOrbs.forEach((orb) => { orb.collected = false; });
    hazards.forEach((hazard) => { hazard.currentX = hazard.x; hazard.currentY = hazard.baseY; });
    particles.length = 0;
    toasts.length = 0;
    fireworks.length = 0;
    discoveryStrip.querySelectorAll(".discovery-card").forEach((card) => card.remove());
    discoveryEmpty.hidden = false;
    document.querySelector("#discovery-count").textContent = "0 / 5 field notes";
    document.querySelector("#orb-stat").textContent = `Orbs: 0/${orbs.length}`;
    document.querySelector("#timer-stat").textContent = "Time: 00:00";
    document.querySelector("#shield-stat").textContent = "Shields: ♥ ♥ ♥";
    document.querySelector("#shield-stat").setAttribute("aria-label", "Three shields");
    document.querySelector("#elevation-stat").textContent = "Elevation: 0m → 3,000m+";
    document.querySelector("#objective-stat").textContent = "Zone 1: Collect 3 Zone Orbs";
    document.querySelector("#final-score").textContent = "Final stats";
    startOverlay.hidden = false;
    victoryOverlay.hidden = true;
    touchButtons.forEach((button) => { button.disabled = true; });
    clearInputs();
    canvas.focus({ preventScroll: true });
  }

  document.querySelector("#start-mission").addEventListener("click", startMission);
  document.querySelector("#play-again").addEventListener("click", resetMission);

  soundButton.addEventListener("click", () => {
    muted = !muted;
    soundButton.setAttribute("aria-pressed", String(!muted));
    soundButton.textContent = muted ? "Unmute Sound" : "Mute Sound";
    if (!muted) playTone("switch");
  });

  touchButtons.forEach((button) => {
    const action = button.dataset.input;
    const press = (event) => {
      event.preventDefault();
      if (!active || missionComplete) return;
      inputs[action] = true;
      button.classList.add("is-held");
      if (typeof button.setPointerCapture === "function") button.setPointerCapture(event.pointerId);
    };
    const release = (event) => {
      if (event) event.preventDefault();
      inputs[action] = false;
      button.classList.remove("is-held");
    };
    button.addEventListener("pointerdown", press);
    button.addEventListener("pointerup", release);
    button.addEventListener("pointercancel", release);
    button.addEventListener("lostpointercapture", release);
    button.addEventListener("contextmenu", (event) => event.preventDefault());
  });

  document.addEventListener("keydown", (event) => {
    if (!active || !keyboardEnabled || missionComplete) return;
    if (event.target instanceof Element && event.target.closest("button, a, input, select, textarea")) return;
    if (event.code === "ShiftLeft" || event.code === "ShiftRight") {
      inputs.sprint = true;
      return;
    }
    const input = keys.get(event.key) || keys.get(event.code);
    if (!input) return;
    event.preventDefault();
    inputs[input] = true;
  });

  document.addEventListener("keyup", (event) => {
    if (!active || !keyboardEnabled || missionComplete) return;
    if (event.code === "ShiftLeft" || event.code === "ShiftRight") {
      inputs.sprint = false;
      return;
    }
    const input = keys.get(event.key) || keys.get(event.code);
    if (!input) return;
    if (!(event.target instanceof Element) || !event.target.closest("button, a, input, select, textarea")) event.preventDefault();
    inputs[input] = false;
  });

  document.addEventListener("pointerdown", (event) => {
    if (!active) return;
    const target = event.target;
    if (target instanceof Element && target.closest("#skip-game, #continue-portfolio")) {
      releaseKeyboard();
      return;
    }
    if (target === canvas) {
      keyboardEnabled = true;
      canvas.focus({ preventScroll: true });
    } else if (!gameShell.contains(target)) {
      releaseKeyboard();
    } else if (!(target instanceof Element) || !target.closest(".touch-button")) {
      clearInputs();
    }
  }, true);

  window.addEventListener("blur", releaseKeyboard);
  window.addEventListener("pointerup", () => {
    touchButtons.forEach((button) => {
      if (!button.classList.contains("is-held")) return;
      inputs[button.dataset.input] = false;
      button.classList.remove("is-held");
    });
  });

  updateHud();
  window.requestAnimationFrame(frame);
})();
