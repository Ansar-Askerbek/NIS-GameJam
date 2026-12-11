window.GravityPhysics = {
  getAcceleration(x, y, vx, vy, level, playerObjects) {
    let ax = 0, ay = 0;
    const { G_GRAVITY, SOFTENING_SQ } = GAME_CONFIG.PHYSICS;

    // 1. Гравитационные массы (всегда притягивают)
    const allGravity = [
      ...(level.gravityWells || []),
      ...playerObjects.filter(o => o.type === "gravity")
    ];

    for (const g of allGravity) {
      const dx = g.x - x;
      const dy = g.y - y;
      const distSq = dx * dx + dy * dy + SOFTENING_SQ;
      const dist = Math.sqrt(distSq);
      const forceMag = (G_GRAVITY * g.M) / distSq;

      ax += forceMag * (dx / dist);
      ay += forceMag * (dy / dist);
    }

    // 2. Вязкие среды (сопротивление F = -b * v)
    for (const dz of level.dragZones || []) {
      if (x >= dz.x && x <= dz.x + dz.w && y >= dz.y && y <= dz.y + dz.h) {
        ax -= dz.drag * vx;
        ay -= dz.drag * vy;
      }
    }

    return { ax, ay };
  }
};