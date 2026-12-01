import { clamp } from './physics.js';

/**
 * Simulates a bonded dual-metal thermal strip with inertia, ambient drift,
 * target alignment windows, stabilization hold timing, and circuit latching.
 */
export class ThermalAssembly {
  constructor(config) {
    this.id = config.id;
    this.unitCode = config.unitCode || 'B-01';
    this.x = config.x;
    this.y = config.y;
    this.bridgeId = config.bridgeId;

    // Configurable thermal parameters
    this.neutralTemperature = config.neutralTemperature ?? 50;
    this.minimumAngle = config.minimumAngle ?? -35;
    this.maximumAngle = config.maximumAngle ?? 35;
    this.bendCoefficient = config.bendCoefficient ?? (25 / 18);

    this.ambientTemp = config.ambientTemp ?? 28;
    this.startTemp = config.startTemp ?? 34;
    this.heatRate = config.heatRate ?? 24;
    this.coolRate = config.coolRate ?? 24;
    this.driftRate = config.driftRate ?? 1.4;
    this.inertia = config.inertia ?? 20;

    // Latch threshold config
    this.targetTemp = config.targetTemp ?? 68;
    this.tempTolerance = config.tempTolerance ?? 2.0;
    this.targetAngle = config.targetAngle ?? 25;
    this.angleTolerance = config.angleTolerance ?? 1.5;
    this.stabilizationDuration = config.stabilizationDuration ?? 0.6;

    // Live simulation state
    this.temperature = this.startTemp;
    this.thermalVelocity = 0;
    this.angle = this.computeAngle(this.temperature);
    this.stabilizationTimer = 0;
    this.latched = false;
    this.latchPulse = 0;

    this.heatingActive = false;
    this.coolingActive = false;
  }

  reset() {
    this.temperature = this.startTemp;
    this.thermalVelocity = 0;
    this.angle = this.computeAngle(this.temperature);
    this.stabilizationTimer = 0;
    this.latched = false;
    this.latchPulse = 0;
    this.heatingActive = false;
    this.coolingActive = false;
  }

  computeAngle(temp) {
    return clamp(
      (temp - this.neutralTemperature) * this.bendCoefficient,
      this.minimumAngle,
      this.maximumAngle
    );
  }

  isTempInRange() {
    return Math.abs(this.temperature - this.targetTemp) <= this.tempTolerance;
  }

  isAngleInRange() {
    return Math.abs(this.angle - this.targetAngle) <= this.angleTolerance;
  }

  isWithinWindow() {
    return this.isTempInRange() && this.isAngleInRange();
  }

  isStabilized() {
    return this.isWithinWindow() && this.stabilizationTimer >= this.stabilizationDuration;
  }

  canLatch() {
    return !this.latched && this.isStabilized();
  }

  getFeedbackState() {
    if (this.latched) return { code: 'aligned', label: 'CIRCUIT LATCHED' };
    if (this.isStabilized()) return { code: 'aligned', label: 'READY TO LATCH [E]' };
    if (this.isWithinWindow()) return { code: 'aligned', label: 'STABILIZING...' };

    const diff = this.temperature - this.targetTemp;
    if (Math.abs(diff) <= this.tempTolerance * 3.2) {
      return { code: 'near', label: 'APPROACHING TARGET' };
    }
    if (diff < 0) return { code: 'cold', label: 'TOO COLD' };
    return { code: 'hot', label: 'TOO HOT' };
  }

  update(dt, { heatInput, coolInput, particles, audio, timeSec }) {
    if (this.latchPulse > 0) {
      this.latchPulse = Math.max(0, this.latchPulse - dt * 1.4);
    }

    if (this.latched) {
      this.heatingActive = false;
      this.coolingActive = false;
      // Smoothly lock exact target temperature & angle for crisp mechanical seating
      this.temperature += (this.targetTemp - this.temperature) * Math.min(1, dt * 10);
      this.angle = this.computeAngle(this.temperature);
      return;
    }

    this.heatingActive = !!heatInput;
    this.coolingActive = !!coolInput;

    let targetRate = 0;
    if (this.heatingActive && !this.coolingActive) {
      targetRate = this.heatRate;
      if (particles) particles.emitThermalHeat(this.x, this.y - 42);
      if (audio) audio.playHeat(timeSec);
    } else if (this.coolingActive && !this.heatingActive) {
      targetRate = -this.coolRate;
      if (particles) particles.emitThermalCool(this.x, this.y - 42);
      if (audio) audio.playCool(timeSec);
    } else {
      // Environmental temperature drift toward ambient temperature
      const ambientDiff = this.ambientTemp - this.temperature;
      if (Math.abs(ambientDiff) > 0.05) {
        targetRate = Math.sign(ambientDiff) * Math.min(this.driftRate, Math.abs(ambientDiff));
      }
    }

    // Thermal inertia: velocity smoothly approaches targetRate (higher damping on release for crisp control)
    const activeDrive = this.heatingActive !== this.coolingActive;
    const responseRate = activeDrive ? this.inertia : this.inertia * 1.5;
    const blend = Math.min(1, dt * responseRate);
    this.thermalVelocity += (targetRate - this.thermalVelocity) * blend;

    const prevAngle = this.angle;
    const MIN_TEMP = 0;
    const MAX_TEMP = 100;
    this.temperature = clamp(this.temperature + this.thermalVelocity * dt, MIN_TEMP, MAX_TEMP);
    if ((this.temperature <= MIN_TEMP && this.thermalVelocity < 0) || (this.temperature >= MAX_TEMP && this.thermalVelocity > 0)) {
      this.thermalVelocity = 0;
    }

    this.angle = this.computeAngle(this.temperature);

    if (audio && Math.abs(this.angle - prevAngle) > 0.08 && Math.random() < 0.25) {
      audio.playBridgeMove();
    }

    // Stabilization check: resets immediately if moved outside target window
    if (this.isWithinWindow()) {
      this.stabilizationTimer = Math.min(this.stabilizationDuration, this.stabilizationTimer + dt);
    } else {
      this.stabilizationTimer = 0;
    }
  }

  tryActivateLatch(bridge, particles, audio) {
    if (!this.canLatch()) return false;
    this.latched = true;
    this.latchPulse = 1.0;
    if (bridge) {
      bridge.locked = true;
      bridge.lockAnim = 1.0;
    }
    if (particles) {
      particles.emitCopperSparks(this.x, this.y - 36, 18);
      if (bridge) {
        const seg = bridge.getSurfaceSegment();
        particles.emitElectricalArc(this.x, this.y - 34, bridge.pivotX, bridge.pivotY);
        particles.emitCopperSparks(seg.x2, seg.y2, 16);
      }
      particles.triggerShake(4, 0.22);
    }
    if (audio) {
      audio.playElectricalLatch();
    }
    return true;
  }
}
