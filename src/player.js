import { resolvePlayerWorldCollisions } from './physics.js';

const PLAYER_PHYSICS = {
  maxSpeed: 275,
  gravity: 1350,
  jumpVelocity: -540,
  jumpCutMult: 0.48,
  coyoteTime: 0.11,
  jumpBufferTime: 0.12,
  maxFallSpeed: 820,
};

/**
 * Alpine explorer controller with coyote time, jump buffering, variable jump height,
 * and surface-specific snow, ice, and metal acceleration/friction.
 */
export class Player {
  constructor() {
    this.w = 28;
    this.h = 50;
    this.reset(100, 480);
  }

  reset(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.facing = 1;

    this.onGround = false;
    this.wasOnGround = false;
    this.groundSurface = 'snow';
    this.carriedByPlatform = null;
    this.onBridgeId = null;
    this.atLedgeEdge = false;

    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.landTimer = 0;
    this.breathTimer = 0.6;
    this.stepPhase = 0;

    this.animState = 'idle';
    this.animTime = 0;
    this.isInteracting = false;
    this.dead = false;
    this.deathTimer = 0;
  }

  update(dt, input, level, particles, audio) {
    this.animTime += dt;

    if (this.dead) {
      this.deathTimer += dt;
      this.animState = 'dead';
      return;
    }

    const { maxSpeed, gravity, jumpVelocity, jumpCutMult } = PLAYER_PHYSICS;

    const isIce = this.onGround && this.groundSurface === 'ice';
    const accel = this.onGround ? (isIce ? 760 : 2050) : 1400;
    const decel = this.onGround ? (isIce ? 310 : 2250) : 420;

    // Movement input (even if interacting panel is open, A/D/Space exits interaction cleanly in game.js)
    let moveDir = 0;
    if (!this.isInteracting) {
      if (input.isDown('KeyA', 'ArrowLeft')) moveDir -= 1;
      if (input.isDown('KeyD', 'ArrowRight')) moveDir += 1;
    }

    if (moveDir !== 0) {
      this.facing = moveDir;
      const targetVx = moveDir * maxSpeed;
      if (this.vx < targetVx) {
        this.vx = Math.min(targetVx, this.vx + accel * dt);
      } else if (this.vx > targetVx) {
        this.vx = Math.max(targetVx, this.vx - accel * dt);
      }
    } else {
      if (this.vx > 0) {
        this.vx = Math.max(0, this.vx - decel * dt);
      } else if (this.vx < 0) {
        this.vx = Math.min(0, this.vx + decel * dt);
      }
    }

    // Coyote time & jump buffering
    if (this.onGround) {
      this.coyoteTimer = PLAYER_PHYSICS.coyoteTime;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    if (!this.isInteracting && input.wasPressed('Space', 'KeyW', 'ArrowUp')) {
      this.jumpBufferTimer = PLAYER_PHYSICS.jumpBufferTime;
    } else {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
    }

    if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
      this.vy = jumpVelocity;
      this.onGround = false;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      this.carriedByPlatform = null;
      this.onBridgeId = null;
      if (audio) audio.playJump();
      if (particles) {
        particles.emitLanding(this.x + this.w * 0.5, this.y + this.h, this.groundSurface);
      }
    }

    // Variable jump height when releasing jump key mid-ascent
    if (input.wasReleased('Space', 'KeyW', 'ArrowUp') && this.vy < -120) {
      this.vy *= jumpCutMult;
    }

    // Gravity
    this.vy = Math.min(PLAYER_PHYSICS.maxFallSpeed, this.vy + gravity * dt);

    // Resolve collisions
    this.wasOnGround = this.onGround;
    resolvePlayerWorldCollisions(this, level, dt);

    // Landing feedback
    if (!this.wasOnGround && this.onGround) {
      this.landTimer = 0.14;
      if (particles) {
        particles.emitLanding(this.x + this.w * 0.5, this.y + this.h, this.groundSurface);
      }
      if (audio) {
        audio.playLand(this.groundSurface);
      }
    }

    if (this.landTimer > 0) {
      this.landTimer = Math.max(0, this.landTimer - dt);
    }

    // Footstep cadence synchronized with stride
    if (this.onGround && Math.abs(this.vx) > 45 && !this.isInteracting) {
      const prevSin = Math.sin(this.stepPhase);
      this.stepPhase += dt * (Math.abs(this.vx) / 28);
      const currSin = Math.sin(this.stepPhase);
      if (prevSin < 0 && currSin >= 0) {
        if (audio) audio.playFootstep(this.groundSurface);
      }
    } else {
      this.stepPhase = 0;
    }

    // Frozen breath puff
    this.breathTimer -= dt;
    if (this.breathTimer <= 0) {
      this.breathTimer = 1.4 + Math.random() * 0.9;
      if (particles) {
        particles.emitBreath(this.x + this.w * 0.5, this.y + 13, this.facing);
      }
    }

    // Animation state machine (smooth transitions)
    if (this.isInteracting) {
      this.animState = 'interact';
    } else if (!this.onGround) {
      this.animState = this.vy < 0 ? 'jump' : 'fall';
    } else if (this.landTimer > 0) {
      this.animState = 'land';
    } else if (Math.abs(this.vx) > 175) {
      this.animState = 'run';
    } else if (Math.abs(this.vx) > 14) {
      this.animState = 'walk';
    } else {
      this.animState = 'idle';
    }
  }
}
