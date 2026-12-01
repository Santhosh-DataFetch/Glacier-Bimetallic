import { lerp } from './physics.js';

/**
 * Lightweight Canvas 2D particle, ambient snowfall, electrical arc,
 * and controlled screen-shake manager.
 */
export class ParticleSystem {
  constructor() {
    this.particles = [];
    this.snowflakes = [];
    this.arcs = [];
    this.shakeTime = 0;
    this.shakeStrength = 0;
    this.windSpeed = 24;
  }

  initSnow(count = 75, windSpeed = 24) {
    this.windSpeed = windSpeed;
    this.snowflakes = [];
    for (let i = 0; i < count; i++) {
      this.snowflakes.push({
        x: Math.random() * 1280,
        y: Math.random() * 720,
        r: 1.1 + Math.random() * 2.4,
        vy: 24 + Math.random() * 44,
        vxDrift: (Math.random() - 0.3) * 18,
        alpha: 0.25 + Math.random() * 0.55,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  clearTransient() {
    this.particles = [];
    this.arcs = [];
    this.shakeTime = 0;
    this.shakeStrength = 0;
  }

  triggerShake(strength = 6, duration = 0.25) {
    this.shakeStrength = Math.max(this.shakeStrength, strength);
    this.shakeTime = Math.max(this.shakeTime, duration);
  }

  getShakeOffset() {
    if (this.shakeTime <= 0) return { x: 0, y: 0 };
    const mag = this.shakeStrength * Math.min(1, this.shakeTime * 4);
    return {
      x: (Math.random() * 2 - 1) * mag,
      y: (Math.random() * 2 - 1) * mag,
    };
  }

  spawn({
    x,
    y,
    vx = 0,
    vy = 0,
    life = 0.6,
    size = 3,
    color = '#C8E5E9',
    gravity = 0,
    drag = 0.98,
    glow = false,
    shape = 'circle',
  }) {
    if (this.particles.length > 320) return;
    this.particles.push({
      x,
      y,
      vx,
      vy,
      life,
      maxLife: life,
      size,
      color,
      gravity,
      drag,
      glow,
      shape,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 8,
    });
  }

  emitLanding(x, y, surface = 'snow') {
    const col = surface === 'ice' ? '#70B9CB' : surface === 'metal' ? '#B66B43' : '#C8E5E9';
    for (let i = 0; i < 10; i++) {
      const dir = i % 2 === 0 ? -1 : 1;
      this.spawn({
        x: x + (Math.random() - 0.5) * 14,
        y: y - 2,
        vx: dir * (30 + Math.random() * 75),
        vy: -(25 + Math.random() * 55),
        life: 0.32 + Math.random() * 0.22,
        size: 2 + Math.random() * 2.5,
        color: col,
        gravity: 260,
      });
    }
  }

  emitBreath(x, y, facing) {
    this.spawn({
      x: x + facing * 6,
      y,
      vx: facing * (18 + Math.random() * 14) + this.windSpeed * 0.25,
      vy: -12 - Math.random() * 10,
      life: 0.55 + Math.random() * 0.25,
      size: 3 + Math.random() * 3,
      color: 'rgba(200, 229, 233, 0.45)',
      gravity: -8,
      drag: 0.96,
    });
  }

  emitThermalHeat(x, y) {
    this.spawn({
      x: x + (Math.random() - 0.5) * 32,
      y: y + (Math.random() - 0.5) * 10,
      vx: (Math.random() - 0.5) * 26,
      vy: -(28 + Math.random() * 38),
      life: 0.4 + Math.random() * 0.35,
      size: 2 + Math.random() * 2.6,
      color: Math.random() < 0.65 ? '#FF9B42' : '#ffd59e',
      glow: true,
      gravity: -20,
    });
  }

  emitThermalCool(x, y) {
    this.spawn({
      x: x + (Math.random() - 0.5) * 34,
      y: y + (Math.random() - 0.5) * 10,
      vx: (Math.random() - 0.5) * 28,
      vy: 14 + Math.random() * 26,
      life: 0.45 + Math.random() * 0.3,
      size: 2 + Math.random() * 2.4,
      color: Math.random() < 0.6 ? '#70B9CB' : '#C8E5E9',
      glow: true,
      gravity: 35,
      shape: 'shard',
    });
  }

  emitCopperSparks(x, y, count = 14) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 65 + Math.random() * 165;
      this.spawn({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 40,
        life: 0.28 + Math.random() * 0.3,
        size: 1.8 + Math.random() * 2.2,
        color: Math.random() < 0.7 ? '#FF9B42' : '#70B9CB',
        gravity: 360,
        glow: true,
      });
    }
  }

  emitElectricalArc(x1, y1, x2, y2) {
    this.arcs.push({
      x1,
      y1,
      x2,
      y2,
      life: 0.45,
      maxLife: 0.45,
    });
  }

  emitCorniceDebris(x, y, width, count = 18) {
    for (let i = 0; i < count; i++) {
      this.spawn({
        x: x + Math.random() * width,
        y: y + Math.random() * 14,
        vx: (Math.random() - 0.5) * 140,
        vy: -(30 + Math.random() * 110),
        life: 0.5 + Math.random() * 0.5,
        size: 3 + Math.random() * 5,
        color: Math.random() < 0.7 ? '#C8E5E9' : '#70B9CB',
        gravity: 520,
        shape: 'shard',
      });
    }
  }

  emitShadowWisp(x, y) {
    this.spawn({
      x: x + (Math.random() - 0.5) * 18,
      y: y + (Math.random() - 0.5) * 32,
      vx: (Math.random() - 0.5) * 20,
      vy: -14 - Math.random() * 22,
      life: 0.38 + Math.random() * 0.25,
      size: 3 + Math.random() * 4.5,
      color: Math.random() < 0.7 ? '#34213F' : '#70B9CB',
      glow: true,
      drag: 0.94,
    });
  }

  update(dt, timeSec) {
    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
      if (this.shakeTime === 0) this.shakeStrength = 0;
    }

    for (const s of this.snowflakes) {
      s.y += s.vy * dt;
      s.x += (this.windSpeed + s.vxDrift + Math.sin(timeSec * 1.4 + s.phase) * 14) * dt;
      if (s.y > 728) {
        s.y = -8;
        s.x = Math.random() * 1280;
      }
      if (s.x > 1288) s.x -= 1296;
      if (s.x < -8) s.x += 1296;
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      const damp = Math.pow(p.drag, dt * 60);
      p.vx *= damp;
      p.vy *= damp;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vRot * dt;
    }

    for (let i = this.arcs.length - 1; i >= 0; i--) {
      this.arcs[i].life -= dt;
      if (this.arcs[i].life <= 0) this.arcs.splice(i, 1);
    }
  }

  renderSnow(ctx) {
    ctx.save();
    for (const s of this.snowflakes) {
      ctx.globalAlpha = s.alpha;
      ctx.fillStyle = '#C8E5E9';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  renderParticles(ctx) {
    ctx.save();
    for (const p of this.particles) {
      const t = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = t;
      ctx.fillStyle = p.color;
      if (p.glow) {
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 8;
      } else {
        ctx.shadowBlur = 0;
      }

      if (p.shape === 'shard') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        const s = p.size * lerp(0.5, 1.0, t);
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.lineTo(s * 0.75, 0);
        ctx.lineTo(0, s);
        ctx.lineTo(-s * 0.75, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * lerp(0.45, 1.0, t), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Electrical arcs
    for (const arc of this.arcs) {
      const alpha = Math.max(0, arc.life / arc.maxLife);
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = '#70B9CB';
      ctx.shadowColor = '#70B9CB';
      ctx.shadowBlur = 12;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(arc.x1, arc.y1);
      const steps = 6;
      for (let i = 1; i < steps; i++) {
        const u = i / steps;
        const jx = (Math.random() - 0.5) * 14;
        const jy = (Math.random() - 0.5) * 14;
        ctx.lineTo(lerp(arc.x1, arc.x2, u) + jx, lerp(arc.y1, arc.y2, u) + jy);
      }
      ctx.lineTo(arc.x2, arc.y2);
      ctx.stroke();
    }
    ctx.restore();
  }
}
