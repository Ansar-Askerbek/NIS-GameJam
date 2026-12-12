GAME_LEVELS.push(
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
    walls: [{ x: 450, y: 185, w: 28, h: 230 }],
    fixedCharges: [],
    magneticZones: [],
    gravityWells: [],
    dragZones: []
  },
 {
    {
    id: "elec-2",
    section: "electrostatics",
    name: "Э-2: Диэлектрик",
    description: "Электростатика: Синяя стена ослабляет поле в ε=3 раза, красная — глушит полностью",
    formula: "E' = E / ε (ε = 3)",
    emitter: { x: 90, y: 150, vx: 170, vy: 0, q: 1 },
    target: { x: 860, y: 460, radius: 28 },
    maxCharges: 4,
    maxMagnets: 0,
    maxGravity: 0,
    walls: [
      { x: 330, y: 0, w: 26, h: 340 },
      { x: 600, y: 240, w: 26, h: 360, dielectricEps: 3 }
    ],
    fixedCharges: [{ x: 470, y: 310, q: -0.9, fixed: true }],
    magneticZones: [],
    gravityWells: [],
    dragZones: []
  }
);
