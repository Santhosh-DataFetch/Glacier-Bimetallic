import { aabbOverlap } from './physics.js';

/** Seven sequential lifecycle states for shearing snow cornice hazards. */
export const CORNICE_STATES = {
  STABLE: 'STABLE',
  WARNING: 'WARNING',
  CRACKING: 'CRACKING',
  SHEARING: 'SHEARING',
  FALLING: 'FALLING',
  UNSAFE: 'UNSAFE',
  RECOVERY: 'RECOVERY',
};

/** Overhead snow overhang that cycles through telegraph, fracture, fall, and recovery. */
export class SnowCornice {
  constructor(config) {
    this.id = config.id;
    this.x = config.x;
    this.anchorY = config.anchorY;
    this.w = config.w ?? 76;
    this.h = config.h ?? 30;
    this.impactY = config.impactY;

    this.timings = {
      stable: config.stableDuration ?? 2.4,
      warning: config.warningDuration ?? 1.4,
      cracking: config.crackingDuration ?? 1.1,
      shearing: config.shearingDuration ?? 0.25,
      unsafe: config.unsafeDuration ?? 1.15,
      recovery: config.recoveryDuration ?? 1.6,
    };
    this.initialOffset = config.initialOffset ?? 0;

    this.reset();
  }

  reset() {
    this.state = CORNICE_STATES.STABLE;
    this.stateTimer = 0;
    this.y = this.anchorY;
    this.vy = 0;
    this.jitterX = 0;
    this.jitterY = 0;
    this.crackProgress = 0;
    this.recoveryProgress = 1;

    // Apply optional phase offset within STABLE/WARNING so cornices stagger naturally
    if (this.initialOffset > 0) {
      this.stateTimer = Math.min(this.timings.stable * 0.9, this.initialOffset);
    }
  }

  update(dt, particles, audio) {
    this.stateTimer += dt;
    this.jitterX = 0;
    this.jitterY = 0;

    switch (this.state) {
      case CORNICE_STATES.STABLE: {
        this.y = this.anchorY;
        this.vy = 0;
        this.crackProgress = 0;
        this.recoveryProgress = 1;
        if (this.stateTimer >= this.timings.stable) {
          this._enter(CORNICE_STATES.WARNING);
        }
        break;
      }

      case CORNICE_STATES.WARNING: {
        this.jitterX = Math.sin(this.stateTimer * 42) * 1.4;
        if (particles && Math.random() < dt * 10) {
          particles.spawn({
            x: this.x + Math.random() * this.w,
            y: this.y + this.h,
            vx: (Math.random() - 0.5) * 18,
            vy: 25 + Math.random() * 40,
            life: 0.45,
            size: 2.2,
            color: '#C8E5E9',
            gravity: 160,
          });
        }
        if (this.stateTimer >= this.timings.warning) {
          this._enter(CORNICE_STATES.CRACKING);
          if (audio) audio.playCorniceCrack();
        }
        break;
      }

      case CORNICE_STATES.CRACKING: {
        const p = Math.min(1, this.stateTimer / this.timings.cracking);
        this.crackProgress = p;
        this.jitterX = (Math.random() - 0.5) * (2.5 + p * 3.5);
        this.jitterY = Math.random() * 1.5;
        if (particles && Math.random() < dt * 22) {
          particles.spawn({
            x: this.x + Math.random() * this.w,
            y: this.y + this.h * 0.85,
            vx: (Math.random() - 0.5) * 45,
            vy: 30 + Math.random() * 70,
            life: 0.5,
            size: 2.8,
            color: '#70B9CB',
            gravity: 340,
            shape: 'shard',
          });
        }
        if (this.stateTimer >= this.timings.cracking) {
          this._enter(CORNICE_STATES.SHEARING);
          if (audio) audio.playCorniceCrack();
          if (particles) particles.triggerShake(3, 0.16);
        }
        break;
      }

      case CORNICE_STATES.SHEARING: {
        this.crackProgress = 1;
        this.jitterX = (Math.random() - 0.5) * 5;
        this.y = this.anchorY + (this.stateTimer / this.timings.shearing) * 10;
        if (this.stateTimer >= this.timings.shearing) {
          this._enter(CORNICE_STATES.FALLING);
          this.vy = 140;
        }
        break;
      }

      case CORNICE_STATES.FALLING: {
        const CORNICE_FALL_GRAVITY = 1550;
        this.vy += CORNICE_FALL_GRAVITY * dt;
        this.y += this.vy * dt;
        if (this.y + this.h >= this.impactY) {
          this.y = this.impactY - this.h;
          this.vy = 0;
          this._enter(CORNICE_STATES.UNSAFE);
          if (particles) {
            particles.emitCorniceDebris(this.x, this.impactY - 8, this.w, 24);
            particles.triggerShake(7.5, 0.28);
          }
          if (audio) audio.playCorniceCollapse();
        }
        break;
      }

      case CORNICE_STATES.UNSAFE: {
        this.y = this.impactY - this.h;
        if (this.stateTimer >= this.timings.unsafe) {
          this._enter(CORNICE_STATES.RECOVERY);
          this.y = this.anchorY;
        }
        break;
      }

      case CORNICE_STATES.RECOVERY: {
        this.y = this.anchorY;
        this.recoveryProgress = Math.min(1, this.stateTimer / this.timings.recovery);
        if (this.stateTimer >= this.timings.recovery) {
          this._enter(CORNICE_STATES.STABLE);
        }
        break;
      }
    }
  }

  _enter(nextState) {
    this.state = nextState;
    this.stateTimer = 0;
  }

  isHazardous() {
    return (
      this.state === CORNICE_STATES.FALLING ||
      this.state === CORNICE_STATES.UNSAFE
    );
  }

  getHazardRect() {
    if (this.state === CORNICE_STATES.FALLING) {
      return { x: this.x + 6, y: this.y + 4, w: this.w - 12, h: this.h - 4 };
    }
    // Jagged ice rubble spike mound during UNSAFE
    return { x: this.x + 8, y: this.impactY - 18, w: this.w - 16, h: 18 };
  }

  checkPlayerCollision(player) {
    if (!this.isHazardous()) return false;
    return aabbOverlap(player, this.getHazardRect());
  }
}
