const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

let currentLevelIdx = 0;
let currentTool = "plus";
let isRunning = false;
let playerObjects = [];
let draggingObj = null;
let hoverPos = null;

let particle = { x: 0, y: 0, vx: 0, vy: 0, q: 1, radius: 6, trail: [] };

// Простой синтезатор звуков (Web Audio API — без внешних mp3 файлов)
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function playBeep(freq, type = "sine", duration = 0.12) {
  if (audioCtx.state === "suspended") audioCtx.resume();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + duration);
}

function initLevelButtons() {
  const container = document.getElementById("levelButtons");
  container.innerHTML = "";
  GAME_LEVELS.forEach((lvl, idx) => {
    const btn = document.createElement("button");
    btn.textContent = lvl.name;
    if (idx === currentLevelIdx) btn.classList.add("active");
    btn.onclick = () => loadLevel(idx);
    container.appendChild(btn);
  });
}

function loadLevel(idx) {
  currentLevelIdx = idx;
  playerObjects = [];
  initLevelButtons();
  const lvl = GAME_LEVELS[currentLevelIdx];
  document.getElementById("levelDesc").textContent = lvl.description;
  resetParticle();
  updateCounters();
}

function resetParticle() {
  isRunning = false;
  const btn = document.getElementById("btnRun");
  btn.textContent = "▶ Пуск";
  btn.className = "btn-launch";
  hideBanner();

  const e = GAME_LEVELS[currentLevelIdx].emitter;
  particle = { x: e.x, y: e.y, vx: e.vx, vy: e.vy, q: e.q, radius: 6, trail: [{ x: e.x, y: e.y }] };
}

function clearPlayerObjects() {
  playerObjects = [];
  resetParticle();
  updateCounters();
  playBeep(260, "triangle", 0.1);
}

function toggleSimulation() {
  if (isRunning) {
    resetParticle();
  } else {
    resetParticle();
    isRunning = true;
    const btn = document.getElementById("btnRun");
    btn.textContent = "■ Стоп";
    btn.className = "btn-stop";
    playBeep(520, "sine", 0.15);
  }
}

function setTool(tool) {
  currentTool = tool;
  ["toolPlus", "toolMinus", "toolMagnet", "toolErase"].forEach(id => {
    document.getElementById(id).classList.remove("active");
  });
  const map = { plus: "toolPlus", minus: "toolMinus", magnet: "toolMagnet", erase: "toolErase" };
  document.getElementById(map[tool]).classList.add("active");
}

function updateCounters() {
  const lvl = GAME_LEVELS[currentLevelIdx];
  const usedCharges = playerObjects.filter(o => o.type === "charge").length;
  const usedMagnets = playerObjects.filter(o => o.type === "magnet").length;
  document.getElementById("chargesLeft").textContent = lvl.sandbox ? "∞" : Math.max(0, lvl.maxCharges - usedCharges);
  document.getElementById("magnetsLeft").textContent = lvl.sandbox ? "∞" : Math.max(0, lvl.maxMagnets - usedMagnets);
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

// Расчет короткого прогноза траектории в режиме расстановки
function computePreview() {
  if (isRunning || !document.getElementById("togglePreview").checked) return [];
  const lvl = GAME_LEVELS[currentLevelIdx];
  const sim = { x: particle.x, y: particle.y, vx: particle.vx, vy: particle.vy, q: particle.q, radius: particle.radius };
  const pts = [{ x: sim.x, y: sim.y }];
  for (let i = 0; i < 65; i++) {
    PhysicsEngine.stepRK4(sim, lvl, playerObjects, 1 / 60);
    pts.push({ x: sim.x, y: sim.y });
    const col = PhysicsEngine.checkCollisions(sim, lvl, playerObjects, canvas.width, canvas.height);
    if (col.status !== "running") break;
  }
  return pts;
}

// Управление мышью
function getMousePos(evt) {
  const rect = canvas.getBoundingClientRect();
  return { x: evt.clientX - rect.left, y: evt.clientY - rect.top };
}

function findObjectAt(pos) {
  for (let i = playerObjects.length - 1; i >= 0; i--) {
    const o = playerObjects[i];
    const hitR = o.type === "magnet" ? 30 : 20;
    if (Math.hypot(pos.x - o.x, pos.y - o.y) <= hitR) return i;
  }
  return -1;
}

canvas.addEventListener("mousedown", (e) => {
  if (e.button !== 0) return;
  const pos = getMousePos(e);
  const hitIdx = findObjectAt(pos);

  if (currentTool === "erase") {
    if (hitIdx !== -1) {
      playerObjects.splice(hitIdx, 1);
      if (isRunning) resetParticle();
      updateCounters();
      playBeep(220, "sawtooth", 0.08);
    }
    return;
  }

  // Если кликнули по существующему объекту — начинаем перетаскивание
  if (hitIdx !== -1) {
    draggingObj = playerObjects[hitIdx];
    if (isRunning) resetParticle();
    return;
  }

  // Иначе ставим новый объект
  const lvl = GAME_LEVELS[currentLevelIdx];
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
  }

  if (isRunning) resetParticle();
  updateCounters();
});

canvas.addEventListener("mousemove", (e) => {
  hoverPos = getMousePos(e);
  if (draggingObj) {
    draggingObj.x = hoverPos.x;
    draggingObj.y = hoverPos.y;
  }
});

canvas.addEventListener("mouseup", () => { draggingObj = null; });
canvas.addEventListener("mouseleave", () => { hoverPos = null; draggingObj = null; });

canvas.addEventListener("contextmenu", (e) => {
  e.preventDefault();
  const pos = getMousePos(e);
  const hitIdx = findObjectAt(pos);
  if (hitIdx !== -1) {
    playerObjects.splice(hitIdx, 1);
    if (isRunning) resetParticle();
    updateCounters();
    playBeep(220, "sawtooth", 0.08);
  }
});

// Главный цикл
let lastTime = performance.now();
function loop(now) {
  const dt = Math.min(0.033, (now - lastTime) / 1000);
  lastTime = now;
  const lvl = GAME_LEVELS[currentLevelIdx];

  if (isRunning) {
    // 4 подшага на кадр для максимальной точности физики
    const subSteps = 4;
    const subDt = dt / subSteps;
    for (let i = 0; i < subSteps; i++) {
      PhysicsEngine.stepRK4(particle, lvl, playerObjects, subDt);
      const res = PhysicsEngine.checkCollisions(particle, lvl, playerObjects, canvas.width, canvas.height);
      if (res.status === "win") {
        isRunning = false;
        showBanner("УРОВЕНЬ ПРОЙДЕН! Траектория рассчитана верно.", true);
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

  const preview = computePreview();
  Renderer.draw(ctx, canvas.width, canvas.height, lvl, playerObjects, particle, preview, hoverPos, currentTool);
  requestAnimationFrame(loop);
}

loadLevel(0);
requestAnimationFrame(loop);