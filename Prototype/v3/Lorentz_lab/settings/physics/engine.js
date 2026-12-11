window.PhysicsEngine = {
  getAcceleration(x, y, vx, vy, qParticle, level, playerObjects) {
    const e = ElectrostaticsPhysics.getAcceleration(x, y, qParticle, level, playerObjects);
    const m = MagnetismPhysics.getAcceleration(x, y, vx, vy, qParticle, level, playerObjects);
    const g = GravityPhysics.getAcceleration(x, y, vx, vy, level, playerObjects);

    return {
      ax: e.ax + m.ax + g.ax,
      ay: e.ay + m.ay + g.ay
    };
  },

  stepRK4(p, level, playerObjects, dt) {
    const a1 = this.getAcceleration(p.x, p.y, p.vx, p.vy, p.q, level, playerObjects);
    const k1vx = a1.ax * dt, k1vy = a1.ay * dt;
    const k1x = p.vx * dt, k1y = p.vy * dt;

    const a2 = this.getAcceleration(p.x + k1x * 0.5, p.y + k1y * 0.5, p.vx + k1vx * 0.5, p.vy + k1vy * 0.5, p.q, level, playerObjects);
    const k2vx = a2.ax * dt, k2vy = a2.ay * dt;
    const k2x = (p.vx + k1vx * 0.5) * dt, k2y = (p.vy + k1vy * 0.5) * dt;

    const a3 = this.getAcceleration(p.x + k2x * 0.5, p.y + k2y * 0.5, p.vx + k2vx * 0.5, p.vy + k2vy * 0.5, p.q, level, playerObjects);
    const k3vx = a3.ax * dt, k3vy = a3.ay * dt;
    const k3x = (p.vx + k2vx * 0.5) * dt, k3y = (p.vy + k2vy * 0.5) * dt;

    const a4 = this.getAcceleration(p.x + k3x, p.y + k3y, p.vx + k3vx, p.vy + k3vy, p.q, level, playerObjects);
    const k4vx = a4.ax * dt, k4vy = a4.ay * dt;
    const k4x = (p.vx + k3vx) * dt, k4y = (p.vy + k3vy) * dt;

    p.x += (k1x + 2 * k2x + 2 * k3x + k4x) / 6;
    p.y += (k1y + 2 * k2y + 2 * k3y + k4y) / 6;
    p.vx += (k1vx + 2 * k2vx + 2 * k3vx + k4vx) / 6;
    p.vy += (k1vy + 2 * k2vy + 2 * k3vy + k4vy) / 6;
  },

  checkCollisions(p, level, playerObjects, width, height) {
    if (p.x < 0 || p.x > width || p.y < 0 || p.y > height) {
      return { status: "fail", reason: "Частица покинула пределы поля" };
    }

    if (Math.hypot(p.x - level.target.x, p.y - level.target.y) <= level.target.radius) {
      return { status: "win" };
    }

    for (const w of level.walls || []) {
      const closestX = Math.max(w.x, Math.min(p.x, w.x + w.w));
      const closestY = Math.max(w.y, Math.min(p.y, w.y + w.h));
      if (Math.hypot(p.x - closestX, p.y - closestY) <= p.radius) {
        return { status: "fail", reason: "Столкновение с барьером" };
      }
    }

    const allCores = [
      ...(level.fixedCharges || []),
      ...(level.gravityWells || []),
      ...playerObjects.filter(o => o.type === "charge" || o.type === "gravity")
    ];
    for (const c of allCores) {
      if (Math.hypot(p.x - c.x, p.y - c.y) <= p.radius + 10) {
        return { status: "fail", reason: "Поглощение ядром объекта" };
      }
    }

    return { status: "running" };
  }
};