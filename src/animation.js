/**
 * Layered Arctic Noir procedural character & shadow animator.
 * Draws the alpine explorer (and 3-second shadow echo) with consistent foot grounding
 * and smooth transitions across 8 states: idle, walk, run, jump, fall, land, interact, dead.
 */
export function drawExplorer(ctx, entity, { isShadow = false, timeSec = 0, nearThermal = false } = {}) {
  const cx = entity.x + entity.w * 0.5;
  const footY = entity.y + entity.h;
  const dir = entity.facing || 1;
  const state = entity.animState || 'idle';
  const t = entity.animTime || 0;

  // Compute joint pose parameters
  let bodyBob = 0;
  let bodyTilt = 0;
  let squashY = 1;
  let legL = 0; // radians
  let legR = 0;
  let armF = 0;
  let armB = 0;
  let scarfAngle = -0.25;
  let deathFade = 1;

  if (state === 'idle') {
    bodyBob = Math.sin(t * 2.6) * 1.4;
    armF = Math.sin(t * 2.6) * 0.06;
    armB = -armF;
    scarfAngle = -0.2 + Math.sin(timeSec * 3.1) * 0.14;
  } else if (state === 'walk') {
    const ph = t * 7.5;
    bodyBob = Math.abs(Math.sin(ph)) * -2.2;
    bodyTilt = 0.06;
    legL = Math.sin(ph) * 0.52;
    legR = -legL;
    armF = -legL * 0.72;
    armB = legL * 0.72;
    scarfAngle = -0.45 + Math.sin(ph * 1.2) * 0.16;
  } else if (state === 'run') {
    const ph = t * 12.2;
    bodyBob = Math.abs(Math.sin(ph)) * -3.2;
    bodyTilt = 0.18;
    legL = Math.sin(ph) * 0.78;
    legR = -legL;
    armF = -legL * 0.85;
    armB = legL * 0.85;
    scarfAngle = -0.78 + Math.sin(ph * 1.4) * 0.22;
  } else if (state === 'jump') {
    bodyTilt = 0.1;
    squashY = 1.05;
    legL = 0.45;
    legR = -0.35;
    armF = -0.85;
    armB = 0.45;
    scarfAngle = -0.95;
  } else if (state === 'fall') {
    bodyTilt = -0.06;
    legL = 0.22 + Math.sin(t * 10) * 0.08;
    legR = -0.28 - Math.sin(t * 10) * 0.08;
    armF = -1.25 + Math.sin(t * 8) * 0.15;
    armB = -1.05 - Math.sin(t * 8) * 0.15;
    scarfAngle = -1.3 + Math.sin(t * 14) * 0.2;
  } else if (state === 'land') {
    squashY = 0.86;
    bodyBob = 4.5;
    bodyTilt = 0.12;
    legL = 0.32;
    legR = -0.24;
    armF = 0.45;
    armB = -0.35;
    scarfAngle = -0.4;
  } else if (state === 'interact') {
    bodyBob = Math.sin(t * 3.2) * 1.0;
    bodyTilt = 0.14;
    armF = -0.95 + Math.sin(t * 5.0) * 0.12;
    armB = 0.15;
    scarfAngle = -0.25 + Math.sin(timeSec * 3.4) * 0.12;
  } else if (state === 'dead') {
    const dtRatio = Math.min(1, (entity.deathTimer || 0) / 0.55);
    bodyTilt = -1.35 * dtRatio;
    bodyBob = 18 * dtRatio;
    squashY = 1 - 0.15 * dtRatio;
    deathFade = 1 - 0.65 * dtRatio;
  }

  ctx.save();
  ctx.translate(cx, footY);
  ctx.scale(dir, 1);

  if (isShadow) {
    // Subtle spectral distortion & violet/cyan edge aura
    const jitterX = Math.sin(timeSec * 23 + t * 5) * 1.4;
    const jitterY = Math.cos(timeSec * 19 + t * 7) * 1.0;
    ctx.translate(jitterX, jitterY);
    ctx.globalAlpha = 0.86;
  } else {
    ctx.globalAlpha = deathFade;
  }

  // Ground shadow ellipse
  if (!isShadow && entity.onGround) {
    ctx.save();
    ctx.fillStyle = 'rgba(4, 10, 18, 0.48)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 13, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.translate(0, bodyBob);
  ctx.scale(1 / Math.sqrt(squashY), squashY);
  ctx.rotate(bodyTilt);

  // Color palette switch: Explorer vs 3-Second Shadow
  const cSuitDark = isShadow ? '#0d0814' : '#0d1e33';
  const cSuitMid = isShadow ? '#1c1127' : '#183552';
  const cSuitRim = isShadow ? '#70B9CB' : '#70B9CB';
  const cCopper = isShadow ? '#56326d' : '#B66B43';
  const cGlow = isShadow ? '#8b54b8' : (nearThermal ? '#FF9B42' : '#ffaa55');
  const cHoodTrim = isShadow ? '#34213F' : '#C8E5E9';
  const cBoot = isShadow ? '#09050e' : '#09121e';

  if (isShadow) {
    ctx.shadowColor = '#34213F';
    ctx.shadowBlur = 14;
  }

  const drawLimb = (ox, oy, ang, len, width, col, boot = false) => {
    ctx.save();
    ctx.translate(ox, oy);
    ctx.rotate(ang);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.roundRect(-width * 0.5, 0, width, len, width * 0.4);
    ctx.fill();
    if (boot) {
      ctx.fillStyle = cBoot;
      ctx.beginPath();
      ctx.roundRect(-width * 0.55, len - 6, width + 4, 7, 2.5);
      ctx.fill();
      ctx.fillStyle = cCopper;
      ctx.fillRect(-width * 0.45, len - 6, width + 1, 1.8);
    }
    ctx.restore();
  };

  // Back leg & back arm
  drawLimb(-2, -18, legR, 18, 6.2, cSuitDark, true);
  drawLimb(-2, -33, armB, 14, 5.0, cSuitDark, false);

  // Flowing expedition scarf (secondary motion)
  ctx.save();
  ctx.translate(-3, -36);
  ctx.rotate(scarfAngle);
  ctx.fillStyle = isShadow ? '#34213F' : '#8d4d2e';
  ctx.beginPath();
  ctx.moveTo(0, -2);
  ctx.quadraticCurveTo(-11, -4, -19, 1);
  ctx.quadraticCurveTo(-11, 5, 0, 3);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Expedition backpack + glowing thermal instrument
  ctx.save();
  ctx.translate(-9, -35);
  ctx.fillStyle = isShadow ? '#150d20' : '#162b42';
  ctx.strokeStyle = cCopper;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.roundRect(-5, 0, 9, 16, 3);
  ctx.fill();
  ctx.stroke();

  // Glowing thermal instrument core attached to backpack
  ctx.save();
  ctx.shadowColor = isShadow ? '#70B9CB' : cGlow;
  ctx.shadowBlur = isShadow ? 10 : 12;
  ctx.fillStyle = isShadow ? '#70B9CB' : cGlow;
  ctx.beginPath();
  ctx.arc(-2, 4, 2.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.restore();

  // Front leg
  drawLimb(2, -18, legL, 18, 6.4, cSuitMid, true);

  // Torso (heavy winter parka)
  ctx.fillStyle = cSuitMid;
  ctx.beginPath();
  ctx.moveTo(-7, -37);
  ctx.lineTo(7, -37);
  ctx.lineTo(9, -15);
  ctx.lineTo(-8, -15);
  ctx.closePath();
  ctx.fill();

  // Copper harness belt & trim
  ctx.fillStyle = cCopper;
  ctx.fillRect(-7.5, -21, 15.5, 2.5);
  ctx.fillRect(-1, -36, 2.2, 16);

  // Cyan rim light along front edge
  ctx.strokeStyle = cSuitRim;
  ctx.lineWidth = isShadow ? 1.5 : 1.0;
  ctx.globalAlpha = isShadow ? 0.72 : 0.45;
  ctx.beginPath();
  ctx.moveTo(6.5, -36);
  ctx.lineTo(8.5, -16);
  ctx.stroke();
  ctx.globalAlpha = isShadow ? 0.86 : deathFade;

  // Head & fur-lined hood
  ctx.save();
  ctx.translate(1, -43);
  // Hood outer
  ctx.fillStyle = cSuitMid;
  ctx.beginPath();
  ctx.arc(0, 0, 8.2, 0, Math.PI * 2);
  ctx.fill();
  // Fur trim
  ctx.strokeStyle = cHoodTrim;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.arc(1.5, 0, 7.2, -1.2, 1.2);
  ctx.stroke();

  // Visor / Explorer goggles
  ctx.save();
  ctx.shadowColor = isShadow ? '#70B9CB' : '#70B9CB';
  ctx.shadowBlur = isShadow ? 12 : 6;
  ctx.fillStyle = isShadow ? '#92e5f7' : '#70B9CB';
  ctx.beginPath();
  ctx.roundRect(1.5, -3.2, 6.2, 4.0, 1.6);
  ctx.fill();
  ctx.restore();
  ctx.restore();

  // Front arm + glove
  ctx.save();
  ctx.translate(2, -33);
  ctx.rotate(armF);
  ctx.fillStyle = cSuitMid;
  ctx.beginPath();
  ctx.roundRect(-2.6, 0, 5.2, 12, 2.4);
  ctx.fill();
  ctx.fillStyle = cCopper;
  ctx.beginPath();
  ctx.roundRect(-2.8, 10, 5.6, 4.5, 2);
  ctx.fill();
  ctx.restore();

  // Violet distortion rings for shadow
  if (isShadow) {
    ctx.strokeStyle = 'rgba(112, 185, 203, 0.35)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(0, -24, 13 + Math.sin(timeSec * 8) * 2, 23, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}
