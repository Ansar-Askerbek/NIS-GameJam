window.PhysicsEngine = {
  getAcceleration(x, y, vx, vy, qParticle, level, playerObjects, mass = 1) {
    const e = ElectrostaticsPhysics.getAcceleration(x, y, qParticle, level, playerObjects);
    const m = MagnetismPhysics.getAcceleration(x, y, vx, vy, qParticle, level, playerObjects);
    const g = GravityPhysics.getAcceleration(x, y, vx, vy, level, playerObjects);
    const invM = 1 / (mass || 1);

    return {
      ax: (e.ax + m.ax) * invM + g.ax,
      ay: (e.ay + m.ay) * invM + g.ay
    };
  },

  stepRK4(p, level, playerObjects, dt) {
    p.prevX = p.x;
    p.prevY = p.y;
    const mass = p.mass || (level.emitter && level.emitter.mass) || 1;

    const a1 = this.getAcceleration(p.x, p.y, p.vx, p.vy, p.q, level, playerObjects, mass);
    const k1vx = a1.ax * dt, k1vy = a1.ay * dt;
    const k1x = p.vx * dt, k1y = p.vy * dt;

    const a2 = this.getAcceleration(p.x + k1x * 0.5, p.y + k1y * 0.5, p.vx + k1vx * 0.5, p.vy + k1vy * 0.5, p.q, level, playerObjects, mass);
    const k2vx = a2.ax * dt, k2vy = a2.ay * dt;
    const k2x = (p.vx + k1vx * 0.5) * dt, k2y = (p.vy + k1vy * 0.5) * dt;

    const a3 = this.getAcceleration(p.x + k2x * 0.5, p.y + k2y * 0.5, p.vx + k2vx * 0.5, p.vy + k2vy * 0.5, p.q, level, playerObjects, mass);
    const k3vx = a3.ax * dt, k3vy = a3.ay * dt;
    const k3x = (p.vx + k2vx * 0.5) * dt, k3y = (p.vy + k2vy * 0.5) * dt;

    const a4 = this.getAcceleration(p.x + k3x, p.y + k3y, p.vx + k3vx, p.vy + k3vy, p.q, level, playerObjects, mass);
    const k4vx = a4.ax * dt, k4vy = a4.ay * dt;
    const k4x = (p.vx + k3vx) * dt, k4y = (p.vy + k3vy) * dt;

    p.x += (k1x + 2 * k2x + 2 * k3x + k4x) / 6;
    p.y += (k1y + 2 * k2y + 2 * k3y + k4y) / 6;
    p.vx += (k1vx + 2 * k2vx + 2 * k3vx + k4vx) / 6;
    p.vy += (k1vy + 2 * k2vy + 2 * k3vy + k4vy) / 6;
  },

  _segmentIntersectsRect(x1, y1, x2, y2, rx, ry, rw, rh) {
    let t0 = 0, t1 = 1;
    const dx = x2 - x1;
    const dy = y2 - y1;

    if (Math.abs(dx) < 1e-9) {
      if (x1 < rx || x1 > rx + rw) return false;
    } else {
      let tx1 = (rx - x1) / dx;
      let tx2 = (rx + rw - x1) / dx;
      if (tx1 > tx2) { const tmp = tx1; tx1 = tx2; tx2 = tmp; }
      if (tx1 > t0) t0 = tx1;
      if (tx2 < t1) t1 = tx2;
      if (t0 > t1) return false;
    }

    if (Math.abs(dy) < 1e-9) {
      if (y1 < ry || y1 > ry + rh) return false;
    } else {
      let ty1 = (ry - y1) / dy;
      let ty2 = (ry + rh - y1) / dy;
      if (ty1 > ty2) { const tmp = ty1; ty1 = ty2; ty2 = tmp; }
      if (ty1 > t0) t0 = ty1;
      if (ty2 < t1) t1 = ty2;
      if (t0 > t1) return false;
    }

    return true;
  },

  checkCollisions(p, level, playerObjects, width, height) {
    const prevX = p.prevX !== undefined ? p.prevX : p.x;
    const prevY = p.prevY !== undefined ? p.prevY : p.y;
    p.prevX = undefined;
    p.prevY = undefined;

    if (p.x < 0 || p.x > width || p.y < 0 || p.y > height) {
      return { status: "fail", reason: "Частица покинула пределы поля" };
    }

    const tdx = p.x - level.target.x;
    const tdy = p.y - level.target.y;
    if (tdx * tdx + tdy * tdy <= level.target.radius * level.target.radius) {
      return { status: "win" };
    }

    if (p.vx * p.vx + p.vy * p.vy < 16) {
      return { status: "fail", reason: "Частица застряла в вязкой среде" };
    }

    const walls = level.walls;
    if (walls) {
      const r = p.radius;
      const rSq = r * r;
      const movedFast = (p.x - prevX) * (p.x - prevX) + (p.y - prevY) * (p.y - prevY) > rSq;

      for (let i = 0; i < walls.length; i++) {
        const w = walls[i];
        const closestX = Math.max(w.x, Math.min(p.x, w.x + w.w));
        const closestY = Math.max(w.y, Math.min(p.y, w.y + w.h));
        const wdx = p.x - closestX;
        const wdy = p.y - closestY;
        if (wdx * wdx + wdy * wdy <= rSq) {
          return { status: "fail", reason: "Столкновение с барьером" };
        }
        if (movedFast && this._segmentIntersectsRect(prevX, prevY, p.x, p.y, w.x - r, w.y - r, w.w + r * 2, w.h + r * 2)) {
          return { status: "fail", reason: "Столкновение с барьером" };
        }
      }
    }

    const fixedCharges = level.fixedCharges;
    if (fixedCharges) {
      for (let i = 0; i < fixedCharges.length; i++) {
        const c = fixedCharges[i];
        const cr = p.radius + (c.coreRadius || 10);
        const dx = p.x - c.x, dy = p.y - c.y;
        if (dx * dx + dy * dy <= cr * cr) {
          return { status: "fail", reason: "Поглощение ядром объекта" };
        }
      }
    }

    const gravityWells = level.gravityWells;
    if (gravityWells) {
      for (let i = 0; i < gravityWells.length; i++) {
        const g = gravityWells[i];
        const gr = p.radius + (g.coreRadius || 10);
        const dx = p.x - g.x, dy = p.y - g.y;
        if (dx * dx + dy * dy <= gr * gr) {
          return { status: "fail", reason: "Поглощение ядром объекта" };
        }
      }
    }

    for (let i = 0; i < playerObjects.length; i++) {
      const o = playerObjects[i];
      if (o.type !== "charge" && o.type !== "gravity") continue;
      const or = p.radius + (o.coreRadius || 10);
      const dx = p.x - o.x, dy = p.y - o.y;
      if (dx * dx + dy * dy <= or * or) {
        return { status: "fail", reason: "Поглощение ядром объекта" };
      }
    }

    return { status: "running" };
  }
};
