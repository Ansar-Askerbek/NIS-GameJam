window.Renderer = {
  draw(ctx, width, height, level, playerObjects, particle, previewTrail, hoverPos, currentTool) {
    ctx.clearRect(0, 0, width, height);

    // 1. Векторная сетка напряженности электрического поля E
    this.drawVectorField(ctx, width, height, level, playerObjects);

    // 2. Магнитные зоны (Сила Лоренца)
    const allMagnets = [
      ...(level.magneticZones || []),
      ...playerObjects.filter(o => o.type === "magnet")
    ];
    for (const m of allMagnets) {
      ctx.save();
      ctx.fillStyle = "rgba(168, 85, 247, 0.12)";
      ctx.strokeStyle = m.fixed ? "#9333ea" : "#c084fc";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 4]);

      if (m.shape === "rect") {
        ctx.fillRect(m.x, m.y, m.w, m.h);
        ctx.strokeRect(m.x, m.y, m.w, m.h);
        ctx.fillStyle = "#c084fc";
        ctx.font = "12px monospace";
        ctx.fillText(`B = ${m.Bz > 0 ? "+" : ""}${m.Bz} Тл`, m.x + 10, m.y + 20);
      } else {
        const r = m.radius || 95;
        ctx.beginPath();
        ctx.arc(m.x, m.y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#c084fc";
        ctx.font = "bold 14px monospace";
        ctx.textAlign = "center";
        ctx.fillText("⊙ B", m.x, m.y + 5);
      }
      ctx.restore();
    }

    // 3. Стены-диэлектрики
    for (const w of level.walls || []) {
      ctx.save();
      ctx.fillStyle = "#1e1b2e";
      ctx.strokeStyle = "#f43f5e";
      ctx.lineWidth = 2;
      ctx.shadowColor = "#f43f5e";
      ctx.shadowBlur = 8;
      ctx.fillRect(w.x, w.y, w.w, w.h);
      ctx.strokeRect(w.x, w.y, w.w, w.h);
      ctx.restore();
    }

    // 4. Прогноз траектории (пунктир)
    if (previewTrail && previewTrail.length > 1) {
      ctx.save();
      ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.moveTo(previewTrail[0].x, previewTrail[0].y);
      for (let i = 1; i < previewTrail.length; i++) {
        ctx.lineTo(previewTrail[i].x, previewTrail[i].y);
      }
      ctx.stroke();
      ctx.restore();
    }

    // 5. Эмиттер (старт) и Портал (цель)
    this.drawEmitter(ctx, level.emitter);
    this.drawTarget(ctx, level.target);

    // 6. Заряды (+q и -q)
    const allCharges = [
      ...(level.fixedCharges || []),
      ...playerObjects.filter(o => o.type === "charge")
    ];
    for (const c of allCharges) {
      this.drawCharge(ctx, c);
    }

    // 7. Шлейф и сама частица
    if (particle.trail.length > 1) {
      ctx.save();
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 3;
      ctx.shadowColor = "#38bdf8";
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(particle.trail[0].x, particle.trail[0].y);
      for (let i = 1; i < particle.trail.length; i++) {
        ctx.lineTo(particle.trail[i].x, particle.trail[i].y);
      }
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    ctx.fillStyle = "#ffffff";
    ctx.shadowColor = "#38bdf8";
    ctx.shadowBlur = 15;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 8. Призрак объекта под курсором
    if (hoverPos && currentTool !== "erase") {
      ctx.save();
      ctx.globalAlpha = 0.45;
      if (currentTool === "plus") this.drawCharge(ctx, { x: hoverPos.x, y: hoverPos.y, q: 1 });
      if (currentTool === "minus") this.drawCharge(ctx, { x: hoverPos.x, y: hoverPos.y, q: -1 });
      if (currentTool === "magnet") {
        ctx.strokeStyle = "#c084fc";
        ctx.beginPath();
        ctx.arc(hoverPos.x, hoverPos.y, 95, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  },

  drawVectorField(ctx, width, height, level, playerObjects) {
    const step = 48;
    ctx.save();
    for (let x = step / 2; x < width; x += step) {
      for (let y = step / 2; y < height; y += step) {
        const { ax, ay } = PhysicsEngine.getAcceleration(x, y, 0, 0, 1, level, playerObjects);
        const mag = Math.hypot(ax, ay);
        if (mag < 1) {
          ctx.fillStyle = "#1e293b";
          ctx.fillRect(x - 1, y - 1, 2, 2);
          continue;
        }
        const len = Math.min(16, 4 + Math.log10(mag) * 4);
        const angle = Math.atan2(ay, ax);
        const alpha = Math.min(0.55, 0.12 + mag / 1500);

        ctx.strokeStyle = `rgba(56, 189, 248, ${alpha})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
        ctx.stroke();
      }
    }
    ctx.restore();
  },

  drawCharge(ctx, c) {
    const isPos = c.q > 0;
    const color = isPos ? "#fb7185" : "#38bdf8";
    ctx.save();
    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(c.x, c.y, 14, 0, Math.PI * 2);
    ctx.fill();

    if (c.fixed) {
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    ctx.fillStyle = "#050811";
    ctx.font = "bold 18px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(isPos ? "+" : "−", c.x, c.y + 1);
    ctx.restore();
  },

  drawEmitter(ctx, e) {
    ctx.save();
    ctx.strokeStyle = "#22c55e";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(e.x, e.y, 14, 0, Math.PI * 2);
    ctx.stroke();

    // Вектор начальной скорости v0
    const vLen = 35;
    const ang = Math.atan2(e.vy, e.vx);
    ctx.beginPath();
    ctx.moveTo(e.x, e.y);
    ctx.lineTo(e.x + Math.cos(ang) * vLen, e.y + Math.sin(ang) * vLen);
    ctx.stroke();
    ctx.restore();
  },

  drawTarget(ctx, t) {
    ctx.save();
    ctx.strokeStyle = "#4ade80";
    ctx.fillStyle = "rgba(74, 222, 128, 0.15)";
    ctx.shadowColor = "#4ade80";
    ctx.shadowBlur = 18;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(t.x, t.y, t.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(t.x, t.y, t.radius * 0.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
};