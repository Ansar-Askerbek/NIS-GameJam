GAME_LEVELS.push(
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
    walls: [{ x: 465, y: 250, w: 30, h: 350 }],
    fixedCharges: [],
    magneticZones: [],
    gravityWells: [{ x: 480, y: 165, M: 1.3, fixed: true }],
    dragZones: []
  }
);