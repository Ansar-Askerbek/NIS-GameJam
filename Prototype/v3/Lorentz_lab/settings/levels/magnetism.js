GAME_LEVELS.push(
  {
    id: "mag-1",
    section: "magnetism",
    name: "М-1: Циклотрон",
    description: "Магнетизм: Разверни частицу на 180° с помощью силы Лоренца",
    formula: "F = q·[v × B], R = mv / (|q|B)",
    emitter: { x: 100, y: 480, vx: 230, vy: 0, q: 1 },
    target: { x: 140, y: 130, radius: 28 },
    maxCharges: 1,
    maxMagnets: 1,
    maxGravity: 0,
    walls: [{ x: 0, y: 290, w: 460, h: 26 }],
    fixedCharges: [],
    magneticZones: [{ shape: "rect", x: 540, y: 80, w: 340, h: 440, Bz: 1.35, fixed: true }],
    gravityWells: [],
    dragZones: []
  }
);