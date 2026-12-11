window.PhysicsEngine = {
  K_COULOMB: 3800000,
  G_GRAVITY: 4200000,
  SOFTENING_SQ: 450,

  // Алгоритм Лианга—Барски: проверка пересечения отрезка (x1,y1)-(x2,y2) с прямоугольником стены
  segmentIntersectsRect(x1, y1, x2, y2, r) {
    let t0 = 0, t1 = 1;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const p = [-dx, dx, -dy, dy];
    const q = [x1 - r.x, (r.x + r.w) - x1, y1 - r.y, (r.y + r.h) - y1];

    for (let i = 0; i < 4; i++) {
      if (p[i] === 0) {
        if (q[i] < 0) return false;
      } else {
        const t = q[i] / p[i];
        if (p[i] < 0) {
          if (t > t1) return false;
          if (t > t0) t0 = t;
        } else {
          if (t < t0) return false;
          if (t < t1) t1 = t;
        }
      }
    }
    return t0 <= t1;
  },

  // Коэффициент прохождения электрического поля сквозь стены (0 = экран, 1/eps = диэлектрик)
  getFieldTransmission(x1, y1, x2, y2, walls) {
    let transmission = 1.0;
    for (const w of walls || []) {
      if (this.segmentIntersectsRect(x1, y1, x2, y2, w)) {
        if (w.dielectricEps && w.dielectricEps > 1) {
          transmission /= w.dielectricEps;
        } else {
          return 0; // Полное экранирование поля стеной
        }
      }
    }
    return transmission;
  },

  // Расчет суммарного ускорения (ax, ay) в точке (x, y)
  getAcceleration(x, y, vx, vy, qParticle, level, playerObjects) {
    let ax = 0;
    let ay = 0;

    // 1. Электростатика (Закон Кулона + экранирование/диэлектрики)
    const allCharges = [
      ...(level.fixedCharges || []),
      ...playerObjects.filter(o => o.type === "charge")
    ];

    for (const c of allCharges) {
      const transmission = this.getFieldTransmission(c.x, c.y, x, y, level.walls);
      if (transmission === 0) continue;

      const dx = x - c.x;
      const dy = y - c.y;
      const distSq = dx * dx + dy * dy + this.SOFTENING_SQ;
      const dist = Math.sqrt(distSq);
      const forceMag = ((this.K_COULOMB * qParticle * c.q) / distSq) * transmission;
      ax += forceMag * (dx / dist);
      ay += forceMag * (dy / dist);
    }

    // 2. Гравитация (Закон всемирного тяготения F = G*M*m/r^2 — всегда притягивает)
    const allGravity = [
      ...(level.gravityWells || []),
      ...playerObjects.filter(o => o.type === "gravity")
    ];

    for (const g of allGravity) {
      const dx = g.x - x;
      const dy = g.y - y;
      const distSq = dx * dx + dy * dy + this.SOFTENING_SQ;
      const dist = Math.sqrt(distSq);
      const forceMag = (this.G_GRAVITY * g.M) / distSq;
      ax += forceMag * (dx / dist);
      ay += forceMag * (dy / dist);
    }

    // 3. Магнитное поле (Сила Лоренца: F = q * [v x B])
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
        const dx = x - m.x;
        const dy = y - m.y;
        const r = m.radius || 95;
        if (dx * dx + dy * dy <= r * r) {
          totalBz += m.Bz;
        }
      }
    }

    if (totalBz !== 0) {
      ax += qParticle * vy * totalBz;
      ay += -qParticle * vx * totalBz;
    }

    // 4. Вязкие среды (сопротивление F = -b * v)
    for (const dz of level.dragZones || []) {
      if (x >= dz.x && x <= dz.x + dz.w && y >= dz.y && y <= dz.y + dz.h) {
        ax -= dz.drag * vx;
        ay -= dz.drag * vy;
      }
    }

    return { ax, ay };
  },

  // Интегрирование методом Рунге-Кутты 4-го порядка (RK4)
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