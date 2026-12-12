window.Renderer = {
  _fieldCanvas: null,
  _fieldCtx: null,
  _fieldKey: "",

  draw(ctx, width, height, level, state, previewTrail) {
    const { THEME, SIZES } = GAME_CONFIG;
    const { playerObjects, particle, hoverPos, currentTool, hoveredObjIdx } = state;

    ctx.clearRect(0, 0, width, height);

    // 1. Векторная сетка поля (из кэша)
    this.drawVectorFieldCached(ctx, width, height, level, playerObjects);

    // 2. Вязкие среды
    for (const dz of level.dragZones || []) {
      ctx.save();
      ctx.fillStyle = THEME.dragFill;
      ctx.strokeStyle = THEME.dragStroke;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.fillRect(dz.x, dz.y, dz.w, dz.h);
      ctx.strokeRect(dz.x, dz.y, dz.w, dz.h);
      ctx.fillStyle = THEME.dragStroke;
      ctx.font = "11px monospace";
      ctx.fillText(`Вязкость b=${dz.drag}`, dz.x + 8, dz.y + 18);
      ctx.restore();
    }

    // 3. Магнитные зоны (Bz > 0 -> ⊗ вглубь экрана)
    const drawMagnet = (m) => {
      const symbol = m.Bz >= 0 ? "⊗" : "⊙";
      ctx.save();
      ctx.fillStyle = THEME.magnetFill;
      ctx.strokeStyle = THEME.magnetStroke;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 4]);

      if (m.shape === "rect") {
        ctx.fillRect(m.x, m.y, m.w, m.h);
        ctx.strokeRect(m.x, m.y, m.w, m.h);
        ctx.fillStyle = THEME.magnetStroke;
        ctx.font = "12px monospace";
        ctx.fillText(`${symbol} B = ${m.Bz > 0 ? "+" : ""}${m.Bz} Тл`, m.x + 10, m.y + 20);
        ctx.globalAlpha = 0.22;
        ctx.textAlign = "center";
        for (let gx = m.x + 32; gx < m.x + m.w - 16; gx += 48) {
          for (let gy = m.y + 42; gy < m.y + m.h - 16; gy += 48) {
            ctx.fillText(symbol, gx, gy);
          }
        }
      } else {
        const r = m.radius || SIZES.magnetDefaultRadius;
        ctx.beginPath();
        ctx.arc(m.x, m.y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = THEME.magnetStroke;
        ctx.font = "bold 13px monospace";
        ctx.textAlign = "center";
        ctx.fillText(`${symbol} B`, m.x, m.y + 5);
      }
      ctx.restore();
    };

    for (const m of level.magneticZones || []) drawMagnet(m);
    for (const o of playerObjects) if (o.type === "magnet") drawMagnet(o);

    // 4. Стены (экраны и диэлектрики)
    for (const w of level.walls || []) {
      const isDielectric = w.dielectricEps && w.dielectricEps > 1;
      const stroke = isDielectric ? THEME.dielectricStroke : THEME.wallScreenStroke;
      ctx.save();
      ctx.fillStyle = isDielectric ? THEME.dielectricFill : THEME.wallScreenFill;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2;
      ctx.shadowColor = stroke;
      ctx.shadowBlur = 8;
      ctx.fillRect(w.x, w.y, w.w, w.h);
      ctx.strokeRect(w.x, w.y, w.w, w.h);

      if (isDielectric) {
        ctx.fillStyle = THEME.dielectricStroke;
        ctx.font = "bold 11px monospace";
        ctx.fillText(`ε=${w.dielectricEps}`, w.x + 3, w.y + 16);
      }
      ctx.restore();
    }

    // 5. Прогноз траектории
    if (previewTrail && previewTrail.length > 1) {
      ctx.save();
      ctx.strokeStyle = THEME.previewLine;
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.moveTo(previewTrail[0].x, previewTrail[0].y);
      for (let i = 1; i < previewTrail.length; i++) ctx.lineTo(previewTrail[i].x, previewTrail[i].y);
      ctx.stroke();
      ctx.restore();
    }

    // 6. Старт и Финиш
    this.drawEmitter(ctx, level.emitter);
    this.drawTarget(ctx, level.target);

    // 7. Гравитационные массы и Заряды
    for (const g of level.gravityWells || []) this.drawGravity(ctx, g);
    for (const o of playerObjects) if (o.type === "gravity") this.drawGravity(ctx, o);

    for (const c of level.fixedCharges || []) this.drawCharge(ctx, c);
    for (const o of playerObjects) if (o.type === "charge") this.drawCharge(ctx, o);

    // 8. Подсветка объекта под курсором
    if (hoveredObjIdx !== -1 && playerObjects[hoveredObjIdx]) {
      const target = playerObjects[hoveredObjIdx];
      const ringR = target.type === "magnet" ? (target.radius || SIZES.magnetDefaultRadius) + 4 : 21;
      ctx.save();
      ctx.strokeStyle = currentTool === "erase" ? THEME.eraseHighlight : "#ffffff";
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(target.x, target.y, ringR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 9. Шлейф и частица
    if (particle.trail.length > 1) {
      ctx.save();
      ctx.strokeStyle = THEME.particleTrail;
      ctx.lineWidth = 3;
      ctx.shadowColor = THEME.particleTrail;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(particle.trail[0].x, particle.trail[0].y);
      for (let i = 1; i < particle.trail.length; i++) ctx.lineTo(particle.trail[i].x, particle.trail[i].y);
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    ctx.fillStyle = THEME.particleCore;
    ctx.shadowColor = THEME.particleTrail;
    ctx.shadowBlur = 15;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 10. Призрак нового объекта
    if (hoverPos && currentTool !== "erase" && hoveredObjIdx === -1) {
      ctx.save();
      ctx.globalAlpha = 0.45;
      if (currentTool === "plus") this.drawCharge(ctx, { x: hoverPos.x, y: hoverPos.y, q: 1 });
      if (currentTool === "minus") this.drawCharge(ctx, { x: hoverPos.x, y: hoverPos.y, q: -1 });
      if (currentTool === "gravity") this.drawGravity(ctx, { x: hoverPos.x, y: hoverPos.y, M: 1.2 });
      if (currentTool === "magnet") {
        ctx.strokeStyle = THEME.magnetStroke;
        ctx.beginPath();
        ctx.arc(hoverPos.x, hoverPos.y, SIZES.magnetDefaultRadius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = THEME.magnetStroke;
        ctx.font = "bold 13px monospace";
        ctx.textAlign = "center";
        ctx.fillText("⊗ B", hoverPos.x, hoverPos.y + 5);
      }
      ctx.restore();
    }
  },

  drawVectorFieldCached(ctx, width, height, level, playerObjects) {
    let key = `${width}x${height}:${level.id || level.name}:`;
    for (let i = 0; i < playerObjects.length; i++) {
      const o = playerObjects[i];
      if (o.type === "charge") key += `c${Math.round(o.x)},${Math.round(o.y)},${o.q};`;
      else if (o.type === "gravity") key += `g${Math.round(o.x)},${Math.round(o.y)},${o.M};`;
    }

    if (!this._fieldCanvas || this._fieldCanvas.width !== width || this._fieldCanvas.height !== height) {
      this._fieldCanvas = document.createElement("canvas");
      this._fieldCanvas.width = width;
      this._fieldCanvas.height = height;
      this._fieldCtx = this._fieldCanvas.getContext("2d");
      this._fieldKey = "";
    }

    if (this._fieldKey !== key) {
      this._fieldCtx.clearRect(0, 0, width, height);
      this.drawVectorField(this._fieldCtx, width, height, level, playerObjects);
      this._fieldKey = key;
    }

    ctx.drawImage(this._fieldCanvas, 0, 0);
  },

  drawVectorField(ctx, width, height, level, playerObjects) {
    const { THEME, SIZES } = GAME_CONFIG;
    const step = SIZES.gridStep;
    ctx.save();
    for (let x = step / 2; x < width; x += step) {
      for (let y = step / 2; y < height; y += step) {
        const { ax, ay } = PhysicsEngine.getAcceleration(x, y, 0, 0, 1, level, playerObjects);
        const magSq = ax * ax + ay * ay;
        if (magSq < 1) {
          ctx.fillStyle = THEME.gridDot;
          ctx.fillRect(x - 1, y - 1, 2, 2);
          continue;
        }
        const mag = Math.sqrt(magSq);
        const len = Math.min(16, 4 + Math.log10(mag) * 4);
        const angle = Math.atan2(ay, ax);
        const alpha = Math.min(0.55, 0.12 + mag / 1500);
        const ex = x + Math.cos(angle) * len;
        const ey = y + Math.sin(angle) * len;

        ctx.strokeStyle = `rgba(${THEME.fieldArrowRGB}, ${alpha})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(ex, ey);
        ctx.lineTo(ex - Math.cos(angle - 0.5) * 4, ey - Math.sin(angle - 0.5) * 4);
        ctx.moveTo(ex, ey);
        ctx.lineTo(ex - Math.cos(angle + 0.5) * 4, ey - Math.sin(angle + 0.5) * 4);
        ctx.stroke();
      }
    }
    ctx.restore();
  },

  drawCharge(ctx, c) {
    const { THEME, SIZES } = GAME_CONFIG;
    const isPos = c.q > 0;
    const color = isPos ? THEME.chargePlus : THEME.chargeMinus;
    ctx.save();
    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(c.x, c.y, SIZES.chargeRadius, 0, Math.PI * 2);
    ctx.fill();

    if (c.fixed) {
      ctx.strokeStyle = THEME.fixedStroke;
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

  drawGravity(ctx, g) {
    const { THEME, SIZES } = GAME_CONFIG;
    ctx.save();
    ctx.fillStyle = THEME.gravityFill;
    ctx.shadowColor = THEME.gravityFill;
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.arc(g.x, g.y, SIZES.gravityRadius, 0, Math.PI * 2);
    ctx.fill();

    if (g.fixed) {
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    ctx.fillStyle = "#050811";
    ctx.font = "bold 15px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("M", g.x, g.y + 1);
    ctx.restore();
  },

  drawEmitter(ctx, e) {
    const { THEME } = GAME_CONFIG;
    const isPos = (e.q ?? 1) >= 0;
    const qColor = isPos ? THEME.chargePlus : THEME.chargeMinus;
    const ang = Math.atan2(e.vy, e.vx);
    const ex = e.x + Math.cos(ang) * 35;
    const ey = e.y + Math.sin(ang) * 35;

    ctx.save();
    ctx.strokeStyle = THEME.emitter;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(e.x, e.y, 14, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(e.x + Math.cos(ang) * 14, e.y + Math.sin(ang) * 14);
    ctx.lineTo(ex, ey);
    ctx.lineTo(ex - Math.cos(ang - 0.45) * 7, ey - Math.sin(ang - 0.45) * 7);
    ctx.moveTo(ex, ey);
    ctx.lineTo(ex - Math.cos(ang + 0.45) * 7, ey - Math.sin(ang + 0.45) * 7);
    ctx.stroke();

    ctx.fillStyle = qColor;
    ctx.font = "bold 15px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(isPos ? "+" : "−", e.x, e.y + 1);
    ctx.restore();
  },

  drawTarget(ctx, t) {
    const { THEME } = GAME_CONFIG;
    ctx.save();
    ctx.strokeStyle = THEME.targetStroke;
    ctx.fillStyle = THEME.targetFill;
    ctx.shadowColor = THEME.targetStroke;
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
