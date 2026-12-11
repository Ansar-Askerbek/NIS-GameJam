const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

let activeSection = "all";
let currentLevelId = GAME_LEVELS[0].id;
let completedLevels = new Set();
let currentTool = "plus";
let isRunning = false;
let playerObjects = [];

let draggingObj = null;
let isErasing = false;
let hoverPos = null;
let hoveredObjIdx = -1;

let particle = { x: 0, y: 0, vx: 0, vy: 0, q: 1, radius: 6, trail: [] };

const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function playBeep(freq, type = "sine", duration = 0.1) {
  try {
    if (audioCtx.state === "suspended") audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.07, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (e) {}
}

function getCurrentLevel() {
  return GAME_LEVELS.find(l => l.id === currentLevelId) || GAME_LEVELS[0];
}

function setSectionFilter(section, btnEl) {
  if (btnEl) btnEl.blur();
  activeSection = section;
  document.querySelectorAll("#sectionFilters button").forEach(b => b.classList.remove("filter-active"));
  if (btnEl) btnEl.classList.add("filter-active");

  const filtered = GAME_LEVELS.filter(l => activeSection === "all" || l.section === activeSection);
  if (filtered.length > 0 && !filtered.some(l => l.id === currentLevelId)) {
    loadLevel(filtered[0].id);
  } else {
    renderLevelButtons();
  }
}

function renderLevelButtons() {
  const container = document.getElementById("levelButtons");
  container.innerHTML = "";
  const filtered = GAME_LEVELS.filter(l => activeSection === "all" || l.section === activeSection);

  filtered.forEach(lvl => {
    const btn = document.createElement("button");
    btn.textContent = (completedLevels.has(lvl.id) ? "✓ " : "") + lvl.name;
    if (lvl.id === currentLevelId) btn.classList.add("active");
    if (completedLevels.has(lvl.id)) btn.classList.add("completed");
    btn.onclick = () => {
      btn.blur();
      loadLevel(lvl.id);
    };
    container.appendChild(btn);
  });
}

function loadLevel(levelId) {
  currentLevelId = levelId;
  playerObjects = [];
  hoveredObjIdx = -1;
  renderLevelButtons();

  const lvl = getCurrentLevel();
  document.getElementById("levelDesc").textContent = lvl.description;
  document.getElementById("formulaDisplay").textContent = lvl.formula;

  // Автовыбор доступного инструмента на уровне
  if (lvl.maxCharges > 0) setTool("plus");
  else if (lvl.maxMagnets > 0) setTool("magnet");
  else if (lvl.maxGravity > 0) setTool("gravity");

  resetParticle();
  updateCounters();
}

function resetParticle(btnEl) {
  if (btnEl) btnEl.blur();
  isRunning = false;
  const btn = document.getElementById("btnRun");
  btn.textContent = "▶ Пуск [Space]";
  btn.className = "btn-launch";
  hideBanner();

  const e = getCurrentLevel().emitter;
  particle = { x: e.x, y: e.y, vx: e.vx, vy: e.vy, q: e.q, radius: 6, trail: [{ x: e.x, y: e.y }] };
}

function clearPlayerObjects(btnEl) {
  if (btnEl) btnEl.blur();
  playerObjects = [];
  hoveredObjIdx = -1;
  resetParticle();
  updateCounters();
  playBeep(260, "triangle", 0.1);
}

function toggleSimulation(btnEl) {
  if (btnEl) btnEl.blur();
  if (isRunning) {
    resetParticle();
  } else {
    resetParticle();
    isRunning = true;
    const btn = document.getElementById("btnRun");
    btn.textContent = "■ Стоп [Space]";
    btn.className = "btn-stop";
    playBeep(520, "sine", 0.14);
  }
}

function setTool(tool, btnEl) {
  if (btnEl) btnEl.blur();
  currentTool = tool;
  ["toolPlus", "toolMinus", "toolMagnet", "toolGravity", "toolErase"].forEach(id => {
    document.getElementById(id).classList.remove("active");
  });
  const map = {
    plus: "toolPlus",
    minus: "toolMinus",
    magnet: "toolMagnet",
    gravity: "toolGravity",
    erase: "toolErase"
  };
  document.getElementById(map[tool]).classList.add("active");
}

function updateCounters() {
  const lvl = getCurrentLevel();
  const usedCharges = playerObjects.filter(o => o.type === "charge").length;
  const usedMagnets = playerObjects.filter(o => o.type === "magnet").length;
  const usedGravity = playerObjects.filter(o => o.type === "gravity").length;

  document.getElementById("chargesLeft").textContent = lvl.sandbox ? "∞" : Math.max(0, lvl.maxCharges - usedCharges);
  document.getElementById("magnetsLeft").textContent = lvl.sandbox ? "∞" : Math.max(0, lvl.maxMagnets - usedMagnets);
  document.getElementById("gravityLeft").textContent = lvl.sandbox ? "∞" : Math.max(0, lvl.maxGravity - usedGravity);
}

function showBanner(text, isWin) {
  const banner = document.getElementById("statusBanner");
  banner.textContent = text;
  banner.className = isWin ? "status-win" : "status-fail";
  banner.style.display = "block";
}

function hideBanner() {
  document.getElementById("statusBanner").style.display = "none";
}

function computePreview() {
  if (isRunning || !document.getElementById("togglePreview").checked) return [];
  const lvl = getCurrentLevel();
  const sim = { x: particle.x, y: particle.y, vx: particle.vx, vy: particle.vy, q: particle.q, radius: particle.radius };
  const pts = [{ x: sim.x, y: sim.y }];
  for (let i = 0; i < 70; i++) {
    PhysicsEngine.stepRK4(sim, lvl, playerObjects, 1 / 60);
    pts.push({ x: sim.x, y: sim.y });
    const col = PhysicsEngine.checkCollisions(sim, lvl, playerObjects, canvas.width, canvas.height);
    if (col.status !== "running") break;
  }
  return pts;
}

// Корректный пересчет координат с учетом масштабирования canvas
function getMousePos(evt) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return {
    x: (evt.clientX - rect.left) * scaleX,
    y: (evt.clientY - rect.top) * scaleY
  };
}

// Приоритетный поиск объекта: сначала мелкие (заряды/массы), затем крупные (магниты)
function findObjectAt(pos) {
  for (let i = playerObjects.length - 1; i >= 0; i--) {
    const o = playerObjects[i];
    if (o.type !== "magnet" && Math.hypot(pos.x - o.x, pos.y - o.y) <= 22) return i;
  }
  for (let i = playerObjects.length - 1; i >= 0; i--) {
    const o = playerObjects[i];
    if (o.type === "magnet" && Math.hypot(pos.x - o.x, pos.y - o.y) <= (o.radius || 95)) return i;
  }
  return -1;
}

function eraseAt(pos) {
  const idx = findObjectAt(pos);
  if (idx !== -1) {
    playerObjects.splice(idx, 1);
    hoveredObjIdx = findObjectAt(pos);
    if (isRunning) resetParticle();
    updateCounters();
    playBeep(220, "sawtooth", 0.08);
    return true;
  }
  return false;
}

canvas.addEventListener("mousedown", (e) => {
  if (e.button !== 0) return;
  const pos = getMousePos(e);

  if (currentTool === "erase") {
    isErasing = true;
    eraseAt(pos);
    return;
  }

  const hitIdx = findObjectAt(pos);
  if (hitIdx !== -1) {
    draggingObj = playerObjects[hitIdx];
    if (isRunning) resetParticle();
    return;
  }

  const lvl = getCurrentLevel();
  if (currentTool === "plus" || currentTool === "minus") {
    const used = playerObjects.filter(o => o.type === "charge").length;
    if (!lvl.sandbox && used >= lvl.maxCharges) return;
    playerObjects.push({ type: "charge", x: pos.x, y: pos.y, q: currentTool === "plus" ? 1 : -1 });
    playBeep(currentTool === "plus" ? 640 : 420, "sine", 0.08);
  } else if (currentTool === "magnet") {
    const used = playerObjects.filter(o => o.type === "magnet").length;
    if (!lvl.sandbox && used >= lvl.maxMagnets) return;
    playerObjects.push({ type: "magnet", shape: "circle", x: pos.x, y: pos.y, radius: 95, Bz: 1.5 });
    playBeep(340, "triangle", 0.1);
  } else if (currentTool === "gravity") {
    const used = playerObjects.filter(o => o.type === "gravity").length;
    if (!lvl.sandbox && used >= lvl.maxGravity) return;
    playerObjects.push({ type: "gravity", x: pos.x, y: pos.y, M: 1.2 });
    playBeep(280, "sine", 0.1);
  }

  hoveredObjIdx = findObjectAt(pos);
  if (isRunning) resetParticle();
  updateCounters();
});

canvas.addEventListener("mousemove", (e) => {
  hoverPos = getMousePos(e);

  if (isErasing && currentTool === "erase") {
    eraseAt(hoverPos);
    return;
  }

  if (draggingObj) {
    draggingObj.x = hoverPos.x;
    draggingObj.y = hoverPos.y;
  } else {
    hoveredObjIdx = findObjectAt(hoverPos);
  }
});

window.addEventListener("mouseup", () => {
  draggingObj = null;
  isErasing = false;
});

canvas.addEventListener("mouseleave", () => {
  hoverPos = null;
  hoveredObjIdx = -1;
  draggingObj = null;
  isErasing = false;
});

canvas.addEventListener("contextmenu", (e) => {
  e.preventDefault();
  eraseAt(getMousePos(e));
});

window.addEventListener("keydown", (e) => {
  if (e.code === "Space") {
    e.preventDefault();
    toggleSimulation();
  }
});

let lastTime = performance.now();
function loop(now) {
  const dt = Math.min(0.033, (now - lastTime) / 1000);
  lastTime = now;
  const lvl = getCurrentLevel();

  if (isRunning) {
    const subSteps = 4;
    const subDt = dt / subSteps;
    for (let i = 0; i < subSteps; i++) {
      PhysicsEngine.stepRK4(particle, lvl, playerObjects, subDt);
      const res = PhysicsEngine.checkCollisions(particle, lvl, playerObjects, canvas.width, canvas.height);
      if (res.status === "win") {
        isRunning = false;
        completedLevels.add(lvl.id);
        renderLevelButtons();
        const rank = playerObjects.length <= 1 ? "S (Идеально)" : playerObjects.length <= 2 ? "A (Отлично)" : "B (Пройдено)";
        showBanner(`УРОВЕНЬ ПРОЙДЕН! Ранг: ${rank}`, true);
        playBeep(880, "sine", 0.3);
        break;
      } else if (res.status === "fail") {
        isRunning = false;
        showBanner("СБОЙ: " + res.reason, false);
        playBeep(150, "sawtooth", 0.25);
        break;
      }
    }
    particle.trail.push({ x: particle.x, y: particle.y });
    if (particle.trail.length > 180) particle.trail.shift();
  }

  // Живая телеметрия в углу экрана
  const speed = Math.round(Math.hypot(particle.vx, particle.vy));
  const accObj = PhysicsEngine.getAcceleration(particle.x, particle.y, particle.vx, particle.vy, particle.q, lvl, playerObjects);
  const acc = Math.round(Math.hypot(accObj.ax, accObj.ay));
  document.getElementById("telemetryBox").textContent = `v = ${speed} px/с | a = ${acc} px/с² | Объектов: ${playerObjects.length}`;

  const preview = computePreview();
  Renderer.draw(ctx, canvas.width, canvas.height, lvl, playerObjects, particle, preview, hoverPos, currentTool, hoveredObjIdx);
  requestAnimationFrame(loop);
}

loadLevel(GAME_LEVELS[0].id);
requestAnimationFrame(loop);