window.InputHandler = {
  draggingObj: null,
  isErasing: false,

  init(canvas) {
    canvas.addEventListener("mousedown", (e) => this.onMouseDown(e, canvas));
    canvas.addEventListener("mousemove", (e) => this.onMouseMove(e, canvas));
    window.addEventListener("mouseup", () => { this.draggingObj = null; this.isErasing = false; });
    canvas.addEventListener("mouseleave", () => {
      GameState.hoverPos = null;
      GameState.hoveredObjIdx = -1;
      this.draggingObj = null;
      this.isErasing = false;
    });
    canvas.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      this.eraseAt(this.getMousePos(e, canvas));
    });
    window.addEventListener("keydown", (e) => {
      if (e.code === "Space") {
        e.preventDefault();
        GameApp.toggleSimulation();
      }
    });
  },

  getMousePos(evt, canvas) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (evt.clientX - rect.left) * (canvas.width / rect.width),
      y: (evt.clientY - rect.top) * (canvas.height / rect.height)
    };
  },

  findObjectAt(pos) {
    const list = GameState.playerObjects;
    for (let i = list.length - 1; i >= 0; i--) {
      if (list[i].type !== "magnet" && Math.hypot(pos.x - list[i].x, pos.y - list[i].y) <= 22) return i;
    }
    for (let i = list.length - 1; i >= 0; i--) {
      const r = list[i].radius || GAME_CONFIG.SIZES.magnetDefaultRadius;
      if (list[i].type === "magnet" && Math.hypot(pos.x - list[i].x, pos.y - list[i].y) <= r) return i;
    }
    return -1;
  },

  eraseAt(pos) {
    const idx = this.findObjectAt(pos);
    if (idx !== -1) {
      GameState.playerObjects.splice(idx, 1);
      GameState.hoveredObjIdx = this.findObjectAt(pos);
      if (GameState.isRunning) GameApp.resetParticle();
      GameApp.updateCounters();
      AudioFX.erase();
    }
  },

  onMouseDown(e, canvas) {
    if (e.button !== 0) return;
    const pos = this.getMousePos(e, canvas);

    if (GameState.currentTool === "erase") {
      this.isErasing = true;
      this.eraseAt(pos);
      return;
    }

    const hitIdx = this.findObjectAt(pos);
    if (hitIdx !== -1) {
      this.draggingObj = GameState.playerObjects[hitIdx];
      if (GameState.isRunning) GameApp.resetParticle();
      return;
    }

    const lvl = GameApp.getCurrentLevel();
    const list = GameState.playerObjects;

    if (GameState.currentTool === "plus" || GameState.currentTool === "minus") {
      if (!lvl.sandbox && list.filter(o => o.type === "charge").length >= lvl.maxCharges) return;
      list.push({ type: "charge", x: pos.x, y: pos.y, q: GameState.currentTool === "plus" ? 1 : -1 });
      GameState.currentTool === "plus" ? AudioFX.placePlus() : AudioFX.placeMinus();
    } else if (GameState.currentTool === "magnet") {
      if (!lvl.sandbox && list.filter(o => o.type === "magnet").length >= lvl.maxMagnets) return;
      list.push({ type: "magnet", shape: "circle", x: pos.x, y: pos.y, radius: GAME_CONFIG.SIZES.magnetDefaultRadius, Bz: 1.5 });
      AudioFX.placeOther();
    } else if (GameState.currentTool === "gravity") {
      if (!lvl.sandbox && list.filter(o => o.type === "gravity").length >= lvl.maxGravity) return;
      list.push({ type: "gravity", x: pos.x, y: pos.y, M: 1.2 });
      AudioFX.placeOther();
    }

    GameState.hoveredObjIdx = this.findObjectAt(pos);
    if (GameState.isRunning) GameApp.resetParticle();
    GameApp.updateCounters();
  },

  onMouseMove(e, canvas) {
    const pos = this.getMousePos(e, canvas);
    GameState.hoverPos = pos;

    if (this.isErasing && GameState.currentTool === "erase") {
      this.eraseAt(pos);
      return;
    }

    if (this.draggingObj) {
      this.draggingObj.x = pos.x;
      this.draggingObj.y = pos.y;
    } else {
      GameState.hoveredObjIdx = this.findObjectAt(pos);
    }
  }
};