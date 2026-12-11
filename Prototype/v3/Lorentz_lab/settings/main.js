const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Единое состояние игры (можно смотреть прямо в консоли браузера F12 -> GameState)
window.GameState = {
  activeSection: "all",
  currentLevelId: GAME_LEVELS[0].id,
  completedLevels: new Set(),
  currentTool: "plus",
  isRunning: false,
  playerObjects: [],
  hoverPos: null,
  hoveredObjIdx: -1,
  particle: { x: 0, y: 0, vx: 0, vy: 0, q: 1, radius: GAME_CONFIG.SIZES.particleRadius, trail: [] }
};

window.GameApp = {
  getCurrentLevel() {
    return GAME_LEVELS.find(l => l.id === GameState.currentLevelId) || GAME_LEVELS[0];
  },

  setSectionFilter(section, btnEl) {
    if (btnEl) btnEl.blur();
    GameState.activeSection = section;
    document.querySelectorAll("#sectionFilters button").forEach(b => b.classList.remove("filter-active"));
    if (btnEl) btnEl.classList.add("filter-active");

    const filtered = GAME_LEVELS.filter(l => section === "all" || l.section === section);
    if (filtered.length > 0 && !filtered.some(l => l.id === GameState.currentLevelId)) {
      this.loadLevel(filtered[0].id);
    } else {
      this.renderLevelButtons();
    }
  },

  renderLevelButtons() {
    const container = document.getElementById("levelButtons");
    container.innerHTML = "";
    const filtered = GAME_LEVELS.filter(l => GameState.activeSection === "all" || l.section === GameState.activeSection);

    filtered.forEach(lvl => {
      const btn = document.createElement("button");
      btn.textContent = (GameState.completedLevels.has(lvl.id) ? "✓ " : "") + lvl.name;
      if (lvl.id === GameState.currentLevelId) btn.classList.add("active");
      if (GameState.completedLevels.has(lvl.id)) btn.classList.add("completed");
      btn.onclick = () => { btn.blur(); this.loadLevel(lvl.id); };
      container.appendChild(btn);
    });
  },

  loadLevel(levelId) {
    GameState.currentLevelId = levelId;
    GameState.playerObjects = [];
    GameState.hoveredObjIdx = -1;
    this.renderLevelButtons();

    const lvl = this.getCurrentLevel();
    document.getElementById("levelDesc").textContent = lvl.description;
    document.getElementById("formulaDisplay").textContent = lvl.formula;

    if (lvl.maxCharges > 0) this.setTool("plus");
    else if (lvl.maxMagnets > 0) this.setTool("magnet");
    else if (lvl.maxGravity > 0) this.setTool("gravity");

    this.resetParticle();
    this.updateCounters();
  },

  resetParticle(btnEl) {
    if (btnEl) btnEl.blur();
    GameState.isRunning = false;
    const btn = document.getElementById("btnRun");
    btn.textContent = "▶ Пуск [Space]";
    btn.className = "btn-launch";
    document.getElementById("statusBanner").style.display = "none";

    const e = this.getCurrentLevel().emitter;
    GameState.particle = {
      x: e.x, y: e.y, vx: e.vx, vy: e.vy, q: e.q,
      radius: GAME_CONFIG.SIZES.particleRadius,
      trail: [{ x: e.x, y: e.y }]
    };
  },

  clearPlayerObjects(btnEl) {
    if (btnEl) btnEl.blur();
    GameState.playerObjects = [];
    GameState.hoveredObjIdx = -1;
    this.resetParticle();
    this.updateCounters();
    AudioFX.placeOther();
  },

  toggleSimulation(btnEl) {
    if (btnEl) btnEl.blur();
    if (GameState.isRunning) {
      this.resetParticle();
    } else {
      this.resetParticle();
      GameState.isRunning = true;
      const btn = document.getElementById("btnRun");
      btn.textContent = "■ Стоп [Space]";
      btn.className = "btn-stop";
      AudioFX.launch();
    }
  },

  setTool(tool, btnEl) {
    if (btnEl) btnEl.blur();
    GameState.currentTool = tool;
    ["toolPlus", "toolMinus", "toolMagnet", "toolGravity", "toolErase"].forEach(id => {
      document.getElementById(id).classList.remove("active");
    });
    const map = { plus: "toolPlus", minus: "toolMinus", magnet: "toolMagnet", gravity: "toolGravity", erase: "toolErase" };
    document.getElementById(map[tool]).classList.add("active");
  },

  updateCounters() {
    const lvl = this.getCurrentLevel();
    const list = GameState.playerObjects;
    document.getElementById("chargesLeft").textContent = lvl.sandbox ? "∞" : Math.max(0, lvl.maxCharges - list.filter(o => o.type === "charge").length);
    document.getElementById("magnetsLeft").textContent = lvl.sandbox ? "∞" : Math.max(0, lvl.maxMagnets - list.filter(o => o.type === "magnet").length);
    document.getElementById("gravityLeft").textContent = lvl.sandbox ? "∞" : Math.max(0, lvl.maxGravity - list.filter(o => o.type === "gravity").length);
  },

  showBanner(text, isWin) {
    const banner = document.getElementById("statusBanner");
    banner.textContent = text;
    banner.className = isWin ? "status-win" : "status-fail";
    banner.style.display = "block";
  },

  computePreview() {
    if (GameState.isRunning || !document.getElementById("togglePreview").checked) return [];
    const lvl = this.getCurrentLevel();
    const p = GameState.particle;
    const sim = { x: p.x, y: p.y, vx: p.vx, vy: p.vy, q: p.q, radius: p.radius };
    const pts = [{ x: sim.x, y: sim.y }];

    for (let i = 0; i < GAME_CONFIG.SIZES.previewSteps; i++) {
      PhysicsEngine.stepRK4(sim, lvl, GameState.playerObjects, 1 / 60);
      pts.push({ x: sim.x, y: sim.y });
      if (PhysicsEngine.checkCollisions(sim, lvl, GameState.playerObjects, canvas.width, canvas.height).status !== "running") break;
    }
    return pts;
  }
};

// Запуск
InputHandler.init(canvas);
GameApp.loadLevel(GAME_LEVELS[0].id);

let lastTime = performance.now();
function loop(now) {
  const dt = Math.min(0.033, (now - lastTime) / 1000);
  lastTime = now;
  const lvl = GameApp.getCurrentLevel();
  const p = GameState.particle;

  if (GameState.isRunning) {
    const subSteps = GAME_CONFIG.PHYSICS.SUB_STEPS;
    const subDt = dt / subSteps;
    for (let i = 0; i < subSteps; i++) {
      PhysicsEngine.stepRK4(p, lvl, GameState.playerObjects, subDt);
      const res = PhysicsEngine.checkCollisions(p, lvl, GameState.playerObjects, canvas.width, canvas.height);
      if (res.status === "win") {
        GameState.isRunning = false;
        GameState.completedLevels.add(lvl.id);
        GameApp.renderLevelButtons();
        const count = GameState.playerObjects.length;
        const rank = count <= 1 ? "S (Идеально)" : count <= 2 ? "A (Отлично)" : "B (Пройдено)";
        GameApp.showBanner(`УРОВЕНЬ ПРОЙДЕН! Ранг: ${rank}`, true);
        AudioFX.win();
        break;
      } else if (res.status === "fail") {
        GameState.isRunning = false;
        GameApp.showBanner("СБОЙ: " + res.reason, false);
        AudioFX.fail();
        break;
      }
    }
    p.trail.push({ x: p.x, y: p.y });
    if (p.trail.length > GAME_CONFIG.SIZES.trailLength) p.trail.shift();
  }

  const speed = Math.round(Math.hypot(p.vx, p.vy));
  const accObj = PhysicsEngine.getAcceleration(p.x, p.y, p.vx, p.vy, p.q, lvl, GameState.playerObjects);
  const acc = Math.round(Math.hypot(accObj.ax, accObj.ay));
  document.getElementById("telemetryBox").textContent = `v = ${speed} px/с | a = ${acc} px/с² | Объектов: ${GameState.playerObjects.length}`;

  Renderer.draw(ctx, canvas.width, canvas.height, lvl, GameState, GameApp.computePreview());
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);