window.PhysicsEngine = {
  // Константы подобраны под масштаб экрана 960x600 (физик может калибровать здесь)
  K_COULOMB: 3800000,
  SOFTENING_SQ: 400, // Смягчение (r^2 + eps^2), чтобы частица не улетала в бесконечность вблизи ядра

  // Расчет суммарного ускорения (ax, ay) в точке (x, y) при скорости (vx, vy)
  getAcceleration(x, y, vx, vy, qParticle, level, playerObjects) {
    let ax = 0;
    let ay = 0;

    // 1. Электростатическое взаимодействие (Закон Кулона)
    const allCharges = [
      ...(level.fixedCharges || []),
      ...playerObjects.filter(o => o.type === "charge")
    ];

    for (const c of allCharges) {
      const dx = x - c.x;
      const dy = y - c.y;
      const distSq = dx * dx + dy * dy + this.SOFTENING_SQ;
      const dist = Math.sqrt(distSq);
      // F = k * q1 * q2 / r^2
      const forceMag = (this.K_COULOMB * qParticle * c.q) / distSq;
      ax += forceMag * (dx / dist);
      ay += forceMag * (dy / dist);
    }

    // 2. Магнитное поле (Сила Лоренца: F = q * [v x B])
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
      // В 2D при B = (0, 0, Bz): vxB = (vy * Bz, -vx * Bz)
      ax += qParticle * vy * totalBz;
      ay += -qParticle * vx * totalBz;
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

  // Проверка столкновений и условий победы
  checkCollisions(p, level, playerObjects, width, height) {
    // Выход за границы
    if (p.x < 0 || p.x > width || p.y < 0 || p.y > height) {
      return { status: "fail", reason: "Частица покинула пределы поля" };
    }

    // Попадание в портал (Финиш)
    const distTarget = Math.hypot(p.x - level.target.x, p.y - level.target.y);
    if (distTarget <= level.target.radius) {
      return { status: "win" };
    }

    // Столкновение со стенами (диэлектрики)
    for (const w of level.walls || []) {
      const closestX = Math.max(w.x, Math.min(p.x, w.x + w.w));
      const closestY = Math.max(w.y, Math.min(p.y, w.y + w.h));
      const dist = Math.hypot(p.x - closestX, p.y - closestY);
      if (dist <= p.radius) {
        return { status: "fail", reason: "Столкновение с барьером" };
      }
    }

    // Поглощение ядром заряда
    const allCharges = [
      ...(level.fixedCharges || []),
      ...playerObjects.filter(o => o.type === "charge")
    ];
    for (const c of allCharges) {
      if (Math.hypot(p.x - c.x, p.y - c.y) <= p.radius + 10) {
        return { status: "fail", reason: "Поглощение ядром заряда" };
      }
    }

    return { status: "running" };
  }
};