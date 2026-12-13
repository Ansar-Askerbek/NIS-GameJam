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
    id: "mix-2",
    section: "mixed",
    name: "Ф-2: Фильтр Вина",
    description: "Селектор скоростей: разгоните частицу до v = E/B = 300 px/с, чтобы пройти скрещённые поля по прямой",
    formula: "qE + q[v × B] = 0  ⇒  v = E / B",
    emitter: { x: 80, y: 300, vx: 200, vy: 0, q: 1 },
    target: { x: 860, y: 300, radius: 24 },
    maxCharges: 2,
    maxMagnets: 0,
    maxGravity: 0,
    walls: [
      { x: 620, y: 0, w: 26, h: 266 },
      { x: 620, y: 334, w: 26, h: 266 }
    ],
    fixedCharges: [],
    electricZones: [{ x: 260, y: 150, w: 300, h: 300, Ex: 0, Ey: 270 }],
    magneticZones: [{ shape: "rect", x: 260, y: 150, w: 300, h: 300, Bz: 0.9, fixed: true }],
    gravityWells: [],
    dragZones: []
  },
  {
    id: "mix-3",
    section: "mixed",
    name: "Ф-3: Масс-спектрометр",
    description: "Тяжёлый ион (m = 2.5): повышенная инерция увеличивает радиус поворота R = mv / |qB|",
    formula: "R = m·v / (|q|·B)",
    emitter: { x: 90, y: 440, vx: 260, vy: 0, q: 1, mass: 2.5 },
    target: { x: 850, y: 150, radius: 26 },
    maxCharges: 1,
    maxMagnets: 2,
    maxGravity: 1,
    walls: [
      { x: 430, y: 260, w: 28, h: 340 },
      { x: 660, y: 0, w: 28, h: 250, dielectricEps: 3 }
    ],
    fixedCharges: [],
    magneticZones: [{ shape: "rect", x: 200, y: 240, w: 200, h: 260, Bz: 1.1, fixed: true }],
    gravityWells: [],
    dragZones: []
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
