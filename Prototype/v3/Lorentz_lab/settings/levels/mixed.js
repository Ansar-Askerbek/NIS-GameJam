GAME_LEVELS.push(
  {
    id: "mix-1",
    section: "mixed",
    name: "Ф-1: Синтез полей",
    description: "Мультифизика: Точечные заряды E + магнитная зона B + вязкая среда торможения",
    formula: "F = qE + q[v × B] − b·v",
    emitter: { x: 80, y: 300, vx: 290, vy: 0, q: 1 },
    target: { x: 860, y: 140, radius: 28 },
    maxCharges: 2,
    maxMagnets: 1,
    maxGravity: 1,
    walls: [{ x: 520, y: 230, w: 28, h: 370 }],
    fixedCharges: [],
    magneticZones: [{ shape: "rect", x: 180, y: 160, w: 260, h: 280, Bz: 0.9, fixed: true }],
    gravityWells: [],
    dragZones: [{ x: 580, y: 50, w: 200, h: 170, drag: 0.85 }]
  },
  {
    id: "sandbox",
    section: "mixed",
    name: "Песочница",
    description: "Песочница: Безлимитные заряды, магниты и гравитационные массы",
    formula: "F = F_Кулона + F_Лоренца + F_Гравитации",
    sandbox: true,
    emitter: { x: 100, y: 300, vx: 220, vy: 0, q: 1 },
    target: { x: 860, y: 300, radius: 28 },
    maxCharges: 99,
    maxMagnets: 99,
    maxGravity: 99,
    walls: [],
    fixedCharges: [],
    magneticZones: [],
    gravityWells: [],
    dragZones: []
  }
);
