window.MagnetismPhysics = {
  getAcceleration(x, y, vx, vy, qParticle, level, playerObjects) {
    const allMagnets = [
      ...(level.magneticZones || []),
      ...playerObjects.filter(o => o.type === "magnet")
    ];

    let totalBz = 0;
    for (const m of allMagnets) {
      if (m.shape === "rect") {
        if (x >= m.x && x <= m.x + m.w && y >= m.y && y <= m.y + m.h) {
          totalBz += m.Bz;
        }
      } else {
        const r = m.radius || GAME_CONFIG.SIZES.magnetDefaultRadius;
        if (Math.hypot(x - m.x, y - m.y) <= r) {
          totalBz += m.Bz;
        }
      }
    }

    if (totalBz === 0) return { ax: 0, ay: 0 };

    // F = q * [v x B]
    return {
      ax: qParticle * vy * totalBz,
      ay: -qParticle * vx * totalBz
    };
  }
};