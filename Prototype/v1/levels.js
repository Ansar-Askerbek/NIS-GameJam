window.GAME_LEVELS = [
  {
    name: "Уровень 1",
    description: "Уровень 1: Обойди диэлектрическую стену с помощью заряда Кулона",
    emitter: { x: 100, y: 300, vx: 220, vy: 0, q: 1 },
    target: { x: 850, y: 300, radius: 28 },
    maxCharges: 2,
    maxMagnets: 0,
    walls: [
      { x: 450, y: 190, w: 30, h: 220 }
    ],
    fixedCharges: [],
    magneticZones: []
  },
  {
    name: "Уровень 2",
    description: "Уровень 2: Слалом между барьерами и статическим полем",
    emitter: { x: 90, y: 140, vx: 210, vy: 0, q: 1 },
    target: { x: 860, y: 460, radius: 28 },
    maxCharges: 3,
    maxMagnets: 0,
    walls: [
      { x: 330, y: 0, w: 28, h: 350 },
      { x: 600, y: 250, w: 28, h: 350 }
    ],
    fixedCharges: [
      { x: 470, y: 300, q: 1.2, fixed: true }
    ],
    magneticZones: []
  },
  {
    name: "Уровень 3",
    description: "Уровень 3: Сила Лоренца — закрути частицу в магнитном поле",
    emitter: { x: 100, y: 480, vx: 230, vy: 0, q: 1 },
    target: { x: 140, y: 130, radius: 28 },
    maxCharges: 1,
    maxMagnets: 1,
    walls: [
      { x: 0, y: 290, w: 460, h: 28 }
    ],
    fixedCharges: [],
    magneticZones: [
      { shape: "rect", x: 540, y: 80, w: 340, h: 440, Bz: 1.35, fixed: true }
    ]
  },
  {
    name: "Песочница",
    description: "Песочница: Безлимитные заряды и магниты для экспериментов",
    sandbox: true,
    emitter: { x: 100, y: 300, vx: 220, vy: 0, q: 1 },
    target: { x: 860, y: 300, radius: 28 },
    maxCharges: 99,
    maxMagnets: 99,
    walls: [],
    fixedCharges: [],
    magneticZones: []
  }
];