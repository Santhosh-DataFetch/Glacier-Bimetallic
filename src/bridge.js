const BRIDGE_FOLLOW_RATE = 16;
const LOCK_ANIM_DECAY = 1.5;

/**
 * Mechanical crevasse bridge whose rotation angle tracks a paired ThermalAssembly
 * and locks solidly when the circuit latch engages.
 */
export class CrevasseBridge {
  constructor(config) {
    this.id = config.id;
    this.pivotX = config.pivotX;
    this.pivotY = config.pivotY;
    this.length = config.length ?? 220;
    this.thickness = config.thickness ?? 16;
    this.facing = config.facing ?? 1; // +1 extends right, -1 extends left
    this.assemblyId = config.assemblyId;

    this.angle = 0;
    this.temperature = 50;
    this.locked = false;
    this.lockAnim = 0;
  }

  reset(assembly) {
    this.locked = false;
    this.lockAnim = 0;
    if (assembly) {
      this.angle = assembly.angle;
      this.temperature = assembly.temperature;
    }
  }

  update(dt, assembly) {
    if (assembly) {
      // Smoothly follow simulated bimetallic strip angle
      this.angle += (assembly.angle - this.angle) * Math.min(1, dt * BRIDGE_FOLLOW_RATE);
      this.temperature = assembly.temperature;
    }
    if (this.lockAnim > 0) {
      this.lockAnim = Math.max(0, this.lockAnim - dt * LOCK_ANIM_DECAY);
    }
  }

  getSurfaceSegment() {
    const rad = (this.angle * Math.PI) / 180;
    const x1 = this.pivotX;
    const y1 = this.pivotY;
    const x2 = this.pivotX + this.facing * this.length * Math.cos(rad);
    const y2 = this.pivotY - this.length * Math.sin(rad);
    return { x1, y1, x2, y2 };
  }
}
