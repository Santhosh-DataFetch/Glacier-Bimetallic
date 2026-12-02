import { drawExplorer } from './animation.js';
import { CORNICE_STATES } from './cornice.js';

/**
 * Multi-layered Arctic Noir 2D Canvas renderer handling parallax backdrops,
 * bimetallic bridges, consoles, cornices, shadow echoes, and lighting effects.
 */
export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.backgrounds = {};
    this._loadAssets();
  }

  _loadAssets() {
    const map = {
      cavern: 'assets/bg_cavern.jpg',
      alpine: 'assets/bg_alpine.jpg',
      vault: 'assets/bg_vault.jpg',
      chasm: 'assets/bg_chasm.jpg',
      core: 'assets/bg_core.jpg',
    };
    for (const [key, src] of Object.entries(map)) {
      const img = new Image();
      img.src = src;
      this.backgrounds[key] = img;
    }
  }

  renderTitleBackdrop(timeSec, particles) {
    const ctx = this.ctx;
    ctx.save();
    ctx.clearRect(0, 0, 1280, 720);

    const bg = this.backgrounds.cavern;
    const driftX = Math.sin(timeSec * 0.18) * 14;
    const driftY = Math.cos(timeSec * 0.14) * 6;
    if (bg && bg.complete && bg.naturalWidth > 0) {
      ctx.drawImage(bg, -20 + driftX, -12 + driftY, 1320, 744);
    } else {
      ctx.fillStyle = '#081322';
      ctx.fillRect(0, 0, 1280, 720);
    }

    // Atmospheric Arctic Noir grading
    const grad = ctx.createLinearGradient(0, 0, 1280, 720);
    grad.addColorStop(0, 'rgba(8, 19, 34, 0.55)');
    grad.addColorStop(0.55, 'rgba(18, 40, 62, 0.28)');
    grad.addColorStop(1, 'rgba(8, 19, 34, 0.72)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1280, 720);

    // Glowing copper bimetallic silhouette on right side of title backdrop
    this._drawTitleHeroMachinery(ctx, timeSec);

    this._drawFogBands(ctx, timeSec, 0.3);
    particles.renderSnow(ctx);
    ctx.restore();
  }

  _drawTitleHeroMachinery(ctx, timeSec) {
    ctx.save();
    ctx.translate(930, 445);
    const pulse = 0.5 + 0.5 * Math.sin(timeSec * 1.8);
    // Pedestal silhouette
    ctx.fillStyle = 'rgba(12, 26, 44, 0.85)';
    ctx.strokeStyle = 'rgba(182, 107, 67, 0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-24, -78, 48, 90, 6);
    ctx.fill();
    ctx.stroke();

    // Glowing bimetallic arc
    ctx.shadowColor = '#FF9B42';
    ctx.shadowBlur = 14 + pulse * 10;
    ctx.strokeStyle = '#FF9B42';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, -45, 22, Math.PI * 0.85, Math.PI * 0.15 + Math.sin(timeSec * 0.9) * 0.45);
    ctx.stroke();

    ctx.shadowColor = '#70B9CB';
    ctx.strokeStyle = '#70B9CB';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -45, 16, Math.PI * 0.85, Math.PI * 0.15 + Math.sin(timeSec * 0.9) * 0.45);
    ctx.stroke();
    ctx.restore();
  }

  renderGame(gameState) {
    const { level, player, shadow, particles, activeAssembly, nearbyAssembly, timeSec, exitLockedHintTimer } = gameState;
    const ctx = this.ctx;
    ctx.save();
    ctx.clearRect(0, 0, 1280, 720);

    // Subtle controlled screen shake
    const shake = particles.getShakeOffset();
    ctx.translate(shake.x, shake.y);

    // Subtle parallax factor derived from player offset around center (camera itself remains fixed single-screen!)
    const pxOffset = ((player.x + player.w * 0.5) - 640) / 640;
    const pyOffset = ((player.y + player.h * 0.5) - 360) / 360;

    // 1. Far Background Plate
    const bg = this.backgrounds[level.backgroundKey];
    if (bg && bg.complete && bg.naturalWidth > 0) {
      ctx.drawImage(bg, -18 - pxOffset * 12, -10 - pyOffset * 6, 1316, 740);
    } else {
      ctx.fillStyle = '#081322';
      ctx.fillRect(0, 0, 1280, 720);
    }

    // Arctic Noir moody depth tint
    const skyWash = ctx.createLinearGradient(0, 0, 0, 720);
    skyWash.addColorStop(0, level.index === 1 ? 'rgba(8, 19, 34, 0.42)' : 'rgba(8, 19, 34, 0.35)');
    skyWash.addColorStop(0.7, 'rgba(18, 40, 62, 0.25)');
    skyWash.addColorStop(1, 'rgba(8, 19, 34, 0.78)');
    ctx.fillStyle = skyWash;
    ctx.fillRect(0, 0, 1280, 720);

    // 2. Parallax Mid-Far Architecture & Silhouettes
    this._drawParallaxStructures(ctx, level, pxOffset, timeSec);

    // 3. Atmospheric Fog Behind Midground
    this._drawFogBands(ctx, timeSec, level.stormIntensity);

    // 4. Copper Conduits
    this._drawConduits(ctx, level, timeSec);

    // 5. Geothermal Vent Glows
    if (level.vents && level.vents.length > 0) {
      for (const v of level.vents) {
        this._drawGeothermalVent(ctx, v.x, v.y, timeSec);
      }
    } else if (level.index === 1) {
      this._drawGeothermalVent(ctx, 995, 295, timeSec);
    }

    // 6. Platforms & Moving Ice Platforms
    for (const plat of level.platforms) {
      this._drawPlatform(ctx, plat, timeSec);
    }
    for (const mp of level.movingPlatforms) {
      this._drawPlatform(ctx, mp, timeSec);
    }

    // 7. Glowing Crystals
    for (const c of level.crystals) {
      this._drawCrystalCluster(ctx, c.x, c.y, c.scale, timeSec);
    }

    // 8. Crevasse Bridges & Thermal Assemblies
    for (const br of level.bridges) {
      this._drawBimetallicBridge(ctx, br, timeSec);
    }
    for (const asm of level.assemblies) {
      const focused = activeAssembly && activeAssembly.id === asm.id;
      const nearby = nearbyAssembly && nearbyAssembly.id === asm.id;
      this._drawThermalAssembly(ctx, asm, focused, nearby, timeSec);
    }

    // 9. Exit Airlock Gate
    this._drawExitGate(ctx, level, timeSec, exitLockedHintTimer);

    // 10. Shearing Snow Cornices (Level 2)
    for (const cor of level.cornices) {
      this._drawCornice(ctx, cor, timeSec);
    }

    // 11. Contextual In-World Hints
    this._drawContextualHints(ctx, level, nearbyAssembly);

    // 12. Three-Second Shadow Rift & Shadow Silhouette
    this._drawShadow(ctx, shadow, timeSec);

    // 13. Main Character (Alpine Explorer)
    drawExplorer(ctx, player, {
      isShadow: false,
      timeSec,
      nearThermal: Boolean(nearbyAssembly || activeAssembly),
    });

    // 14. Transient Particles & Arcs
    particles.renderParticles(ctx);

    // 15. Foreground Icicles, Silhouettes & Snowfall
    this._drawForegroundLayer(ctx, level, pxOffset);
    particles.renderSnow(ctx);

    // 16. Shadow Proximity Vignette Warning
    if (shadow.proximity01 > 0.25) {
      const vigAlpha = (shadow.proximity01 - 0.25) * 0.42;
      const vig = ctx.createRadialGradient(640, 360, 260, 640, 360, 740);
      vig.addColorStop(0, 'rgba(52, 33, 63, 0)');
      vig.addColorStop(1, `rgba(52, 33, 63, ${vigAlpha.toFixed(3)})`);
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, 1280, 720);
    }

    ctx.restore();
  }

  _drawParallaxStructures(ctx, level, pxOffset, timeSec) {
    ctx.save();
    ctx.translate(-pxOffset * 22, 0);

    // Distant steel industrial gantry trusses
    ctx.strokeStyle = 'rgba(36, 83, 107, 0.28)';
    ctx.lineWidth = 2;
    const pillars = level.index === 0 ? [210, 660, 1040] : [310, 780];
    for (const x of pillars) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 720);
      ctx.moveTo(x + 28, 0);
      ctx.lineTo(x + 28, 720);
      for (let y = 20; y < 700; y += 52) {
        ctx.moveTo(x, y);
        ctx.lineTo(x + 28, y + 36);
        ctx.moveTo(x + 28, y);
        ctx.lineTo(x, y + 36);
      }
      ctx.stroke();
    }

    // Subtle flickering distant station warning lights
    const blink = 0.4 + 0.6 * Math.abs(Math.sin(timeSec * 1.4));
    ctx.fillStyle = `rgba(255, 155, 66, ${(0.35 * blink).toFixed(2)})`;
    for (const x of pillars) {
      ctx.beginPath();
      ctx.arc(x + 14, 96, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _drawFogBands(ctx, timeSec, intensity) {
    ctx.save();
    for (let i = 0; i < 3; i++) {
      const y = 470 + i * 78;
      const offset = ((timeSec * (14 + i * 9)) % 1280);
      const grad = ctx.createLinearGradient(0, y - 40, 0, y + 50);
      grad.addColorStop(0, 'rgba(112, 185, 203, 0)');
      grad.addColorStop(0.5, `rgba(112, 185, 203, ${(0.045 + intensity * 0.045).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(8, 19, 34, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(-100 + Math.sin(offset * 0.005) * 40, y - 40, 1480, 90);
    }
    ctx.restore();
  }

  _drawConduits(ctx, level, timeSec) {
    ctx.save();
    for (const c of level.conduits) {
      const asm = level.getAssembly(c.assemblyId);
      const energized = asm && asm.latched;

      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      // Outer copper pipe
      ctx.strokeStyle = energized ? '#B66B43' : '#4a3529';
      ctx.lineWidth = 7;
      ctx.beginPath();
      c.points.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.stroke();

      // Inner power trace
      if (energized) {
        ctx.shadowColor = '#70B9CB';
        ctx.shadowBlur = 10;
        ctx.strokeStyle = '#70B9CB';
        ctx.lineWidth = 2.4;
        ctx.setLineDash([12, 10]);
        ctx.lineDashOffset = -timeSec * 65;
        ctx.beginPath();
        c.points.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.shadowBlur = 0;
      }
    }
    ctx.restore();
  }

  _drawGeothermalVent(ctx, x, y, timeSec) {
    ctx.save();
    const pulse = 0.7 + 0.3 * Math.sin(timeSec * 3.8);
    const g = ctx.createRadialGradient(x, y - 14, 4, x, y - 14, 65);
    g.addColorStop(0, `rgba(255, 155, 66, ${(0.28 * pulse).toFixed(2)})`);
    g.addColorStop(1, 'rgba(255, 155, 66, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y - 14, 65, 0, Math.PI * 2);
    ctx.fill();

    // Copper vent grate
    ctx.fillStyle = '#33221a';
    ctx.strokeStyle = '#B66B43';
    ctx.lineWidth = 1.5;
    ctx.fillRect(x - 16, y - 6, 32, 6);
    ctx.strokeRect(x - 16, y - 6, 32, 6);
    ctx.restore();
  }

  _drawPlatform(ctx, plat, timeSec) {
    const { x, y, w, h, surface, oneWay, isMoving } = plat;
    ctx.save();

    // Base body gradient
    const bodyGrad = ctx.createLinearGradient(x, y, x, y + Math.min(h, 120));
    if (surface === 'ice') {
      bodyGrad.addColorStop(0, '#2b6682');
      bodyGrad.addColorStop(0.35, '#193d54');
      bodyGrad.addColorStop(1, '#0b1c2d');
    } else if (surface === 'metal') {
      bodyGrad.addColorStop(0, '#22384e');
      bodyGrad.addColorStop(0.5, '#142537');
      bodyGrad.addColorStop(1, '#091320');
    } else {
      bodyGrad.addColorStop(0, '#1c3a52');
      bodyGrad.addColorStop(0.3, '#12283E');
      bodyGrad.addColorStop(1, '#081322');
    }

    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, oneWay ? 4 : 3);
    ctx.fill();

    // Textured inner details (ice facets, geological glacier strata, or riveted steel trusses)
    if (surface === 'ice') {
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, w, h);
      ctx.clip();
      ctx.fillStyle = 'rgba(112, 185, 203, 0.14)';
      for (let gx = x - 20; gx < x + w + 30; gx += 44) {
        ctx.beginPath();
        ctx.moveTo(gx, y + 6);
        ctx.lineTo(gx + 26, y + 6);
        ctx.lineTo(gx + 8, y + Math.min(h, 95));
        ctx.lineTo(gx - 12, y + Math.min(h, 70));
        ctx.closePath();
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(200, 229, 233, 0.16)';
      ctx.lineWidth = 1.2;
      for (let sx = x + 24; sx < x + w - 20; sx += 58) {
        ctx.beginPath();
        ctx.moveTo(sx, y + 18);
        ctx.lineTo(sx - 12, y + 52);
        ctx.lineTo(sx + 6, y + 84);
        ctx.stroke();
      }
      ctx.restore();
    } else if (surface === 'metal') {
      ctx.strokeStyle = 'rgba(182, 107, 67, 0.35)';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(x + 2, y + 4, w - 4, Math.min(h - 6, 20));
      // Rivets
      ctx.fillStyle = 'rgba(182, 107, 67, 0.55)';
      for (let rx = x + 10; rx < x + w - 8; rx += 26) {
        ctx.beginPath();
        ctx.arc(rx, y + 10, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      if (h > 45) {
        ctx.strokeStyle = 'rgba(36, 83, 107, 0.28)';
        ctx.lineWidth = 2;
        for (let bx = x + 28; bx < x + w - 28; bx += 76) {
          ctx.beginPath();
          ctx.moveTo(bx, y + 24);
          ctx.lineTo(bx, y + h);
          ctx.moveTo(bx, y + 26);
          ctx.lineTo(bx + 36, y + 72);
          ctx.stroke();
        }
      }
    } else {
      // Snow-topped glacier rock strata
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, w, h);
      ctx.clip();
      ctx.fillStyle = 'rgba(36, 83, 107, 0.22)';
      for (let gx = x - 16; gx < x + w + 24; gx += 52) {
        ctx.beginPath();
        ctx.moveTo(gx, y + 14);
        ctx.lineTo(gx + 34, y + 14);
        ctx.lineTo(gx + 14, y + Math.min(h, 110));
        ctx.lineTo(gx - 10, y + Math.min(h, 85));
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // Top surface cap (Snow / Slippery Ice / Steel Catwalk)
    if (surface === 'snow') {
      ctx.fillStyle = '#C8E5E9';
      ctx.beginPath();
      ctx.moveTo(x, y + 8);
      ctx.lineTo(x, y + 2);
      ctx.quadraticCurveTo(x + w * 0.5, y - 2, x + w, y + 2);
      ctx.lineTo(x + w, y + 8);
      for (let sx = x + w; sx >= x; sx -= 20) {
        const dip = 7 + Math.sin(sx * 0.14) * 3;
        ctx.lineTo(sx, y + dip);
      }
      ctx.closePath();
      ctx.fill();
    } else if (surface === 'ice') {
      ctx.fillStyle = '#70B9CB';
      ctx.fillRect(x, y, w, 5);
      // Specular ice sheen
      const sheenX = x + ((timeSec * 38) % Math.max(40, w));
      ctx.fillStyle = 'rgba(200, 229, 233, 0.55)';
      ctx.fillRect(Math.min(x + w - 18, sheenX), y + 1, 16, 2.5);
    } else {
      ctx.fillStyle = '#B66B43';
      ctx.fillRect(x, y, w, 3.5);
    }

    // Moving platform thruster indicator
    if (isMoving) {
      ctx.fillStyle = 'rgba(112, 185, 203, 0.75)';
      ctx.shadowColor = '#70B9CB';
      ctx.shadowBlur = 8;
      ctx.fillRect(x + 8, y + h - 3, 12, 3);
      ctx.fillRect(x + w - 20, y + h - 3, 12, 3);
      ctx.shadowBlur = 0;
    }

    ctx.strokeStyle = 'rgba(112, 185, 203, 0.25)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x, y, w, h);
    ctx.restore();
  }

  _drawCrystalCluster(ctx, x, y, scale, timeSec) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    const glow = 0.65 + 0.35 * Math.sin(timeSec * 2.2 + x * 0.05);
    ctx.shadowColor = '#70B9CB';
    ctx.shadowBlur = 14 * glow;

    const shards = [
      { ox: -7, h: 18, w: 6, tilt: -0.25 },
      { ox: 0, h: 27, w: 8, tilt: 0.04 },
      { ox: 8, h: 15, w: 5.5, tilt: 0.3 },
    ];
    for (const s of shards) {
      ctx.save();
      ctx.translate(s.ox, 0);
      ctx.rotate(s.tilt);
      const grad = ctx.createLinearGradient(0, -s.h, 0, 0);
      grad.addColorStop(0, '#C8E5E9');
      grad.addColorStop(0.5, '#70B9CB');
      grad.addColorStop(1, '#24536B');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(-s.w * 0.5, 0);
      ctx.lineTo(-s.w * 0.35, -s.h * 0.68);
      ctx.lineTo(0, -s.h);
      ctx.lineTo(s.w * 0.45, -s.h * 0.6);
      ctx.lineTo(s.w * 0.5, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  _drawBimetallicBridge(ctx, bridge, timeSec) {
    ctx.save();
    const { pivotX, pivotY, length, thickness, facing, angle, temperature, locked, lockAnim } = bridge;
    const rad = (angle * Math.PI) / 180;

    // Heat vs Frost factor (-1 cold, +1 hot)
    const thermalNorm = (temperature - 50) / 50;
    const heatFactor = Math.max(0, thermalNorm);
    const frostFactor = Math.max(0, -thermalNorm);

    ctx.translate(pivotX, pivotY);
    // Rotate toward tip: if facing == 1, +angle tilts UP (-rad). If facing == -1, +angle tilts UP (+rad)
    ctx.rotate(facing === 1 ? -rad : rad);

    const dirLen = facing * length;
    const xStart = 0;
    const xEnd = dirLen;
    const minX = Math.min(xStart, xEnd);

    // Thermal aura under/around bridge
    if (heatFactor > 0.1) {
      ctx.shadowColor = '#FF9B42';
      ctx.shadowBlur = 10 + heatFactor * 14;
    } else if (frostFactor > 0.1) {
      ctx.shadowColor = '#70B9CB';
      ctx.shadowBlur = 8 + frostFactor * 12;
    }

    // Layer 1 (Top Bonded Layer): High-expansion Copper (#B66B43 -> #FF9B42 when hot)
    const copperGrad = ctx.createLinearGradient(minX, 0, minX + length, 0);
    copperGrad.addColorStop(0, heatFactor > 0.25 ? '#e08446' : '#B66B43');
    copperGrad.addColorStop(0.5, heatFactor > 0.25 ? '#FF9B42' : '#c97b4f');
    copperGrad.addColorStop(1, '#9b5532');
    ctx.fillStyle = copperGrad;
    ctx.fillRect(minX, 0, length, thickness * 0.52);

    // Layer 2 (Bottom Bonded Layer): Low-expansion Steel/Nickel alloy (#24536B -> #70B9CB frost)
    ctx.fillStyle = frostFactor > 0.25 ? '#5ba2b6' : '#24536B';
    ctx.fillRect(minX, thickness * 0.52, length, thickness * 0.48);

    // Frost rime when cooled
    if (frostFactor > 0.15) {
      ctx.fillStyle = `rgba(200, 229, 233, ${(frostFactor * 0.55).toFixed(2)})`;
      ctx.fillRect(minX + 4, 0, length - 8, 3);
    }

    // Mechanical truss cutouts & rivets along the bridge
    ctx.shadowBlur = 0;
    ctx.strokeStyle = locked ? '#46efc0' : 'rgba(200, 229, 233, 0.35)';
    ctx.lineWidth = locked ? 1.8 : 1;
    ctx.strokeRect(minX, 0, length, thickness);

    ctx.fillStyle = '#081322';
    for (let rx = minX + 18; rx < minX + length - 12; rx += 28) {
      ctx.beginPath();
      ctx.arc(rx, thickness * 0.5, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Lock pulse flash
    if (locked) {
      const pulse = 0.45 + 0.35 * Math.sin(timeSec * 5);
      ctx.fillStyle = `rgba(70, 239, 192, ${(0.28 * pulse + lockAnim * 0.5).toFixed(2)})`;
      ctx.fillRect(minX, -2, length, 3);
    }

    ctx.restore();

    // Heavy mechanical pivot gear at anchor
    ctx.save();
    ctx.translate(pivotX, pivotY + 6);
    ctx.fillStyle = '#12283E';
    ctx.strokeStyle = locked ? '#46efc0' : '#B66B43';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = locked ? '#46efc0' : '#FF9B42';
    ctx.beginPath();
    ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _drawThermalAssembly(ctx, asm, focused, nearby, timeSec) {
    ctx.save();
    const { x, y, temperature, targetTemp, latched, stabilizationTimer, stabilizationDuration } = asm;
    const fb = asm.getFeedbackState();

    let statusColor = '#70B9CB';
    if (fb.code === 'aligned') statusColor = '#46efc0';
    else if (fb.code === 'near') statusColor = '#FF9B42';
    else if (fb.code === 'hot') statusColor = '#ff5b5b';

    // Pedestal housing
    ctx.fillStyle = '#102236';
    ctx.strokeStyle = focused ? '#FF9B42' : '#B66B43';
    ctx.lineWidth = focused ? 2.4 : 1.8;
    ctx.beginPath();
    ctx.roundRect(x - 20, y - 54, 40, 54, 5);
    ctx.fill();
    ctx.stroke();

    // Copper side coils
    ctx.fillStyle = '#B66B43';
    ctx.fillRect(x - 24, y - 40, 4, 22);
    ctx.fillRect(x + 20, y - 40, 4, 22);

    // Circular gauge face
    ctx.fillStyle = '#07101c';
    ctx.beginPath();
    ctx.arc(x, y - 34, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = statusColor;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Temperature needle inside world gauge
    const tempAng = -Math.PI * 0.8 + (temperature / 100) * Math.PI * 1.6;
    const targetAng = -Math.PI * 0.8 + (targetTemp / 100) * Math.PI * 1.6;
    ctx.strokeStyle = 'rgba(70, 239, 192, 0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y - 34, 10, targetAng - 0.12, targetAng + 0.12);
    ctx.stroke();

    ctx.strokeStyle = '#FF9B42';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y - 34);
    ctx.lineTo(x + Math.cos(tempAng) * 9, y - 34 + Math.sin(tempAng) * 9);
    ctx.stroke();

    // Stabilization progress bar on console
    const stabRatio = latched ? 1 : stabilizationTimer / stabilizationDuration;
    ctx.fillStyle = '#07101c';
    ctx.fillRect(x - 13, y - 15, 26, 5);
    ctx.fillStyle = statusColor;
    ctx.fillRect(x - 13, y - 15, 26 * stabRatio, 5);

    // Interaction prompt badge
    if ((nearby || focused) && !latched) {
      const bob = Math.sin(timeSec * 4) * 2.5;
      ctx.fillStyle = 'rgba(8, 19, 34, 0.9)';
      ctx.strokeStyle = focused ? '#FF9B42' : '#70B9CB';
      ctx.lineWidth = 1.4;
      const label = focused ? 'PANEL ACTIVE' : '[E] OPERATE';
      ctx.beginPath();
      ctx.roundRect(x - 46, y - 84 + bob, 92, 22, 4);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#C8E5E9';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(label, x, y - 69 + bob);
    }

    ctx.restore();
  }

  _drawExitGate(ctx, level, timeSec, lockedHintTimer) {
    const { x, y, w, h } = level.exit;
    const open = level.allLatched();
    ctx.save();

    // Outer heavy copper bulkhead frame
    ctx.fillStyle = '#0d1e31';
    ctx.strokeStyle = open ? '#46efc0' : '#B66B43';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, [8, 8, 2, 2]);
    ctx.fill();
    ctx.stroke();

    // Inner portal glow
    if (open) {
      const pulse = 0.65 + 0.35 * Math.sin(timeSec * 4.2);
      const portalGrad = ctx.createLinearGradient(x, y, x, y + h);
      portalGrad.addColorStop(0, `rgba(112, 185, 203, ${(0.85 * pulse).toFixed(2)})`);
      portalGrad.addColorStop(0.5, `rgba(70, 239, 192, ${(0.65 * pulse).toFixed(2)})`);
      portalGrad.addColorStop(1, 'rgba(18, 40, 62, 0.9)');
      ctx.shadowColor = '#46efc0';
      ctx.shadowBlur = 18;
      ctx.fillStyle = portalGrad;
      ctx.fillRect(x + 8, y + 10, w - 16, h - 12);
      ctx.shadowBlur = 0;
    } else {
      // Sealed blast shutters
      ctx.fillStyle = '#142a40';
      ctx.fillRect(x + 8, y + 10, w - 16, h - 12);
      ctx.strokeStyle = 'rgba(182, 107, 67, 0.65)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 12, y + 16);
      ctx.lineTo(x + w - 12, y + h - 8);
      ctx.moveTo(x + w - 12, y + 16);
      ctx.lineTo(x + 12, y + h - 8);
      ctx.stroke();
    }

    // Status lamp above gate
    ctx.fillStyle = open ? '#46efc0' : '#FF9B42';
    ctx.shadowColor = open ? '#46efc0' : '#FF9B42';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(x + w * 0.5, y - 8, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Label
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = open ? '#67ffd3' : '#C8E5E9';
    if (lockedHintTimer > 0 && !open) {
      ctx.fillStyle = '#FF9B42';
      ctx.fillText('LATCH CIRCUITS FIRST', x + w * 0.5, y - 20);
    } else {
      ctx.fillText(open ? 'EXIT OPEN' : 'AIRLOCK SEALED', x + w * 0.5, y - 20);
    }

    ctx.restore();
  }

  _drawCornice(ctx, cor, timeSec) {
    ctx.save();
    const { x, y, w, h, anchorY, impactY, state, jitterX, jitterY, crackProgress, recoveryProgress } = cor;

    // Subtle vertical drop-zone warning beam during WARNING / CRACKING / SHEARING / FALLING
    if (
      state === CORNICE_STATES.WARNING ||
      state === CORNICE_STATES.CRACKING ||
      state === CORNICE_STATES.SHEARING ||
      state === CORNICE_STATES.FALLING
    ) {
      const warnAlpha = state === CORNICE_STATES.WARNING ? 0.14 : 0.28;
      ctx.fillStyle = state === CORNICE_STATES.WARNING
        ? `rgba(112, 185, 203, ${warnAlpha})`
        : `rgba(255, 155, 66, ${warnAlpha})`;
      ctx.fillRect(x + 6, anchorY + h, w - 12, impactY - (anchorY + h));

      // Impact zone floor warning line
      ctx.strokeStyle = state === CORNICE_STATES.WARNING ? '#70B9CB' : '#FF9B42';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(x + 4, impactY - 2);
      ctx.lineTo(x + w - 4, impactY - 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    if (state === CORNICE_STATES.UNSAFE) {
      // Jagged shattered snow/ice rubble mound at impactY
      ctx.fillStyle = '#70B9CB';
      ctx.beginPath();
      ctx.moveTo(x + 6, impactY);
      ctx.lineTo(x + 18, impactY - 17);
      ctx.lineTo(x + 34, impactY - 9);
      ctx.lineTo(x + 48, impactY - 20);
      ctx.lineTo(x + 64, impactY - 8);
      ctx.lineTo(x + w - 6, impactY);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      return;
    }

    const scale = state === CORNICE_STATES.RECOVERY ? recoveryProgress : 1;
    const drawX = x + jitterX;
    const drawY = y + jitterY;

    ctx.translate(drawX + w * 0.5, drawY);
    ctx.scale(scale, scale);

    // Anchor rock shelf lip
    if (state !== CORNICE_STATES.FALLING) {
      ctx.fillStyle = '#142a40';
      ctx.fillRect(-w * 0.5 - 4, -8, w + 8, 10);
    }

    // Jagged snow cornice mass
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#C8E5E9');
    grad.addColorStop(0.6, '#70B9CB');
    grad.addColorStop(1, '#24536B');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(-w * 0.5, 0);
    ctx.lineTo(w * 0.5, 0);
    ctx.lineTo(w * 0.44, h * 0.7);
    ctx.lineTo(w * 0.2, h);
    ctx.lineTo(-w * 0.05, h * 0.72);
    ctx.lineTo(-w * 0.28, h * 0.94);
    ctx.lineTo(-w * 0.46, h * 0.6);
    ctx.closePath();
    ctx.fill();

    // Glowing fracture cracks when CRACKING / SHEARING
    if (crackProgress > 0) {
      ctx.strokeStyle = '#FF9B42';
      ctx.shadowColor = '#FF9B42';
      ctx.shadowBlur = 8;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-w * 0.25, 2);
      ctx.lineTo(-w * 0.1, h * 0.45 * crackProgress);
      ctx.lineTo(w * 0.14, h * 0.75 * crackProgress);
      ctx.moveTo(w * 0.18, 2);
      ctx.lineTo(w * 0.05, h * 0.55 * crackProgress);
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    // Small warning icon above cornice
    if (state === CORNICE_STATES.WARNING || state === CORNICE_STATES.CRACKING) {
      const blink = 0.5 + 0.5 * Math.sin(timeSec * 14);
      ctx.fillStyle = state === CORNICE_STATES.CRACKING
        ? `rgba(255, 155, 66, ${0.65 + 0.35 * blink})`
        : 'rgba(200, 229, 233, 0.85)';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(state === CORNICE_STATES.CRACKING ? '! SHEARING !' : '! UNSTABLE !', 0, -14);
    }

    ctx.restore();
  }

  _drawContextualHints(ctx, level, nearbyAssembly) {
    ctx.save();
    ctx.font = '600 11px monospace';
    ctx.textAlign = 'center';
    for (const h of level.hints) {
      let visible = false;
      if (h.condition === 'always') visible = true;
      else if (h.condition.startsWith('unlatched:')) {
        const id = h.condition.split(':')[1];
        const asm = level.getAssembly(id);
        visible = asm && !asm.latched;
      } else if (h.condition.startsWith('latched:')) {
        const id = h.condition.split(':')[1];
        const asm = level.getAssembly(id);
        visible = asm && asm.latched;
      }
      if (!visible) continue;
      if (nearbyAssembly && h.condition.startsWith('unlatched:')) continue;

      const textW = ctx.measureText(h.text).width + 20;
      ctx.fillStyle = 'rgba(8, 19, 34, 0.75)';
      ctx.strokeStyle = 'rgba(112, 185, 203, 0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(h.x - textW * 0.5, h.y - 14, textW, 22, 4);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#C8E5E9';
      ctx.fillText(h.text, h.x, h.y + 1);
    }
    ctx.restore();
  }

  _drawShadow(ctx, shadow, timeSec) {
    if (!shadow.recordingStarted) return;

    if (!shadow.materialized) {
      // Countdown rift ring at spawn showing exact 3s echo buildup
      const cx = shadow.spawnX + shadow.w * 0.5;
      const cy = shadow.spawnY + shadow.h * 0.55;
      ctx.save();
      ctx.strokeStyle = 'rgba(142, 86, 181, 0.75)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(cx, cy, 18, -Math.PI * 0.5, -Math.PI * 0.5 + shadow.chargeProgress * Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(112, 185, 203, 0.55)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, cy, 12 + Math.sin(timeSec * 8) * 2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      return;
    }

    drawExplorer(ctx, shadow, { isShadow: true, timeSec });
  }

  _drawForegroundLayer(ctx, level, pxOffset) {
    ctx.save();
    ctx.translate(pxOffset * 14, 0);

    // Hanging ceiling icicles
    for (const ic of level.icicles) {
      const grad = ctx.createLinearGradient(ic.x, 0, ic.x, ic.len);
      grad.addColorStop(0, '#12283E');
      grad.addColorStop(0.65, '#24536B');
      grad.addColorStop(1, 'rgba(112, 185, 203, 0.72)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(ic.x - 10, -4);
      ctx.lineTo(ic.x + 10, -4);
      ctx.lineTo(ic.x + 2, ic.len * 0.65);
      ctx.lineTo(ic.x, ic.len);
      ctx.lineTo(ic.x - 3, ic.len * 0.6);
      ctx.closePath();
      ctx.fill();
    }

    // Subtle dark vignette framing silhouettes on extreme left/right bottom corners
    ctx.fillStyle = 'rgba(6, 14, 24, 0.72)';
    ctx.beginPath();
    ctx.moveTo(-25, 725);
    ctx.lineTo(-25, 650);
    ctx.lineTo(34, 725);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(1305, 725);
    ctx.lineTo(1305, 645);
    ctx.lineTo(1245, 725);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }
}
