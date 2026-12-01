import { lerp } from './physics.js';

/**
 * Records timestamped explorer trajectories and replays an interpolated
 * spectral echo exactly three seconds behind the player.
 */
export class ThreeSecondShadow {
  constructor(delaySeconds = 3.0) {
    this.delaySeconds = Math.max(0.5, delaySeconds);
    this.collisionTolerance = 6; // inset px for fair silhouette overlap
    this.reset();
  }

  /** Returns the configured echo replay delay in seconds. */
  getDelaySeconds() {
    return this.delaySeconds;
  }

  reset() {
    this.history = [];
    this.clock = 0;
    this.recordingStarted = false;
    this.materialized = false;
    this.spawnX = 0;
    this.spawnY = 0;

    this.x = -999;
    this.y = -999;
    this.w = 28;
    this.h = 50;
    this.facing = 1;
    this.onGround = true;
    this.animState = 'idle';
    this.animTime = 0;
    this.proximity01 = 0;
    this.chargeProgress = 0;
  }

  update(dt, player, particles, audio) {
    if (!this.recordingStarted) {
      this.spawnX = player.x;
      this.spawnY = player.y;
      if (Math.abs(player.vx) > 2 || Math.abs(player.vy) > 2 || !player.onGround) {
        this.recordingStarted = true;
        this.history.push({
          t: 0,
          x: player.x,
          y: player.y,
          vx: player.vx,
          vy: player.vy,
          facing: player.facing,
          onGround: player.onGround,
          animState: player.animState,
          animTime: player.animTime,
        });
      } else {
        this.chargeProgress = 0;
        this.proximity01 = 0;
        return;
      }
    }

    this.clock += dt;
    this.history.push({
      t: this.clock,
      x: player.x,
      y: player.y,
      vx: player.vx,
      vy: player.vy,
      facing: player.facing,
      onGround: player.onGround,
      animState: player.animState,
      animTime: player.animTime,
    });

    // Prune samples older than delay + 1.5s
    const cutoff = this.clock - (this.delaySeconds + 1.5);
    while (this.history.length > 2 && this.history[1].t < cutoff) {
      this.history.shift();
    }

    if (this.clock < this.delaySeconds) {
      this.materialized = false;
      this.chargeProgress = this.clock / this.delaySeconds;
      this.proximity01 = 0;
      return;
    }

    this.materialized = true;
    this.chargeProgress = 1;

    const targetTime = this.clock - this.delaySeconds;
    const sample = this._sampleAt(targetTime);
    if (sample) {
      this.x = sample.x;
      this.y = sample.y;
      this.facing = sample.facing;
      this.onGround = sample.onGround;
      this.animState = sample.animState;
      this.animTime = sample.animTime;
    }

    if (particles && Math.random() < dt * 26) {
      particles.emitShadowWisp(this.x + this.w * 0.5, this.y + this.h * 0.55);
    }

    // Proximity calculation
    const dx = (player.x + player.w * 0.5) - (this.x + this.w * 0.5);
    const dy = (player.y + player.h * 0.5) - (this.y + this.h * 0.5);
    const dist = Math.hypot(dx, dy);
    this.proximity01 = Math.max(0, Math.min(1, 1 - (dist - 36) / 200));

    if (audio && this.proximity01 > 0.35) {
      audio.playShadowWarning(this.clock, this.proximity01);
    }
  }

  _sampleAt(targetTime) {
    const h = this.history;
    if (h.length === 0) return null;
    if (targetTime <= h[0].t) return h[0];
    if (targetTime >= h[h.length - 1].t) return h[h.length - 1];

    // Binary search for bracketing samples
    let lo = 0;
    let hi = h.length - 1;
    while (lo + 1 < hi) {
      const mid = (lo + hi) >> 1;
      if (h[mid].t <= targetTime) lo = mid;
      else hi = mid;
    }

    const a = h[lo];
    const b = h[hi];
    const span = Math.max(0.0001, b.t - a.t);
    const alpha = (targetTime - a.t) / span;

    return {
      x: lerp(a.x, b.x, alpha),
      y: lerp(a.y, b.y, alpha),
      facing: alpha < 0.5 ? a.facing : b.facing,
      onGround: alpha < 0.5 ? a.onGround : b.onGround,
      animState: alpha < 0.5 ? a.animState : b.animState,
      animTime: lerp(a.animTime, b.animTime, alpha),
    };
  }

  checkPlayerCollision(player) {
    if (!this.materialized) return false;
    const tol = this.collisionTolerance;
    const ax = player.x + tol;
    const ay = player.y + tol;
    const aw = Math.max(4, player.w - tol * 2);
    const ah = Math.max(4, player.h - tol * 2);

    const bx = this.x + tol;
    const by = this.y + tol;
    const bw = Math.max(4, this.w - tol * 2);
    const bh = Math.max(4, this.h - tol * 2);

    return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
  }
}
