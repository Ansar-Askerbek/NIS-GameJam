window.GAME_LEVELS = [
  {
    id: "elec-1",
    section: "electrostatics",
    name: "Э-1: Экран",
    description: "Электростатика: Стена блокирует поле! Ставь заряд так, чтобы он «видел» частицу",
    formula: "F = k·q₁q₂ / r² (E = 0 за экраном)",
    emitter: { x: 100, y: 300, vx: 220, vy: 0, q: 1 },
    target: { x: 850, y: 300, radius: 28 },
    maxCharges: 2,
    maxMagnets: 0,
    maxGravity: 0,
    walls: [
      { x: 450, y: 185, w: 28, h: 230 }
    ],
    fixedCharges: [],
    magneticZones: [],
    gravityWells: [],
    dragZones: []
  },
  {
    id: "elec-2",
    section: "electrostatics",
    name: "Э-2: Диэлектрик",
    description: "Электростатика: Синяя стена ослабляет поле в ε=3 раза, красная — глушит полностью",
    formula: "E' = E / ε (ε = 3)",
    emitter: { x: 90, y: 150, vx: 215, vy: 0, q: 1 },
    target: { x: 860, y: 460, radius: 28 },
    maxCharges: 3,
    maxMagnets: 0,
    maxGravity: 0,
    walls: [
      { x: 330, y: 0, w: 26, h: 340 },
      { x: 600, y: 240, w: 26, h: 360, dielectricEps: 3 }
    ],
    fixedCharges: [
      { x: 470, y: 310, q: 1.2, fixed: true }
    ],
    magneticZones: [],
    gravityWells: [],
    dragZones: []
  },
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
    walls: [
      { x: 0, y: 290, w: 460, h: 26 }
    ],
    fixedCharges: [],
    magneticZones: [
      { shape: "rect", x: 540, y: 80, w: 340, h: 440, Bz: 1.35, fixed: true }
    ],
    gravityWells: [],
    dragZones: []
  },
  {
    id: "grav-1",
    section: "gravity",
    name: "Г-1: Праща",
    description: "Гравитация: Используй гравитационный манёвр вокруг массы M, чтобы обогнуть барьер",
    formula: "F = G·M·m / r²",
    emitter: { x: 90, y: 470, vx: 210, vy: -95, q: 1 },
    target: { x: 850, y: 470, radius: 28 },
    maxCharges: 0,
    maxMagnets: 0,
    maxGravity: 2,
    walls: [
      { x: 465, y: 250, w: 30, h: 350 }
    ],
    fixedCharges: [],
    magneticZones: [],
    gravityWells: [
      { x: 480, y: 165, M: 1.3, fixed: true }
    ],
    dragZones: []
  },
  {
    id: "mix-1",
    section: "mixed",
    name: "Ф-1: Фильтр Вина",
    description: "Мультифизика: Скрещенные поля E и B + вязкая среда торможения",
    formula: "F = qE + q[v × B] − b·v",
    emitter: { x: 80, y: 300, vx: 290, vy: 0, q: 1 },
    target: { x: 860, y: 140, radius: 28 },
    maxCharges: 2,
    maxMagnets: 1,
    maxGravity: 1,
    walls: [
      { x: 520, y: 230, w: 28, h: 370 }
    ],
    fixedCharges: [],
    magneticZones: [
      { shape: "rect", x: 180, y: 160, w: 260, h: 280, Bz: 0.9, fixed: true }
    ],
    gravityWells: [],
    dragZones: [
      { x: 580, y: 50, w: 200, h: 170, drag: 1.6 }
    ]
  },
  {
    id: "sandbox",
    section: "mixed",
    name: "Песочница",
    description: "Песочница: Безлимитные заряды, магниты и гравитационные массы для тестов",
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
];