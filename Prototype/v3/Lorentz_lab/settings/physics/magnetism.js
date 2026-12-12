window.MagnetismPhysics = {
  getAcceleration(x, y, vx, vy, qParticle, level, playerObjects) {
    let totalBz = 0;
    const defaultR = GAME_CONFIG.SIZES.magnetDefaultRadius;

    const addZone = (m) => {
      if (m.shape === "rect") {
        if (x >= m.x && x <= m.x + m.w && y >= m.y && y <= m.y + m.h) {
          totalBz += m.Bz;
        }
      } else {
        const r = m.radius || defaultR;
        const dx = x - m.x;
        const dy = y - m.y;
        if (dx * dx + dy * dy <= r * r) {
          totalBz += m.Bz;
        }
      }
    };

    const fixed = level.magneticZones;
    if (fixed) {
      for (let i = 0; i < fixed.length; i++) addZone(fixed[i]);
    }
    for (let i = 0; i < playerObjects.length; i++) {
      if (playerObjects[i].type === "magnet") addZone(playerObjects[i]);
    }

    if (totalBz === 0) return { ax: 0, ay: 0 };

    return {
      ax: qParticle * vy * totalBz,
      ay: -qParticle * vx * totalBz
    };
  }
};
