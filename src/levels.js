import { ThermalAssembly } from './thermal.js';
import { CrevasseBridge } from './bridge.js';
import { SnowCornice } from './cornice.js';

export const LEVEL_DEFINITIONS = [
  {
    index: 0,
    code: 'SECTOR 01 // SUB-ZERO RESEARCH LAB',
    name: 'THE FIRST CONDUCTION',
    introDesc:
      'Heat the bimetallic assembly to +68°C (+25°) to raise the crevasse bridge, engage the circuit latch, and cross before your three-second echo closes in.',
    backgroundKey: 'cavern',
    stormIntensity: 0.25,
    snowCount: 65,
    windSpeed: 18,
    spawn: { x: 100, y: 490 },
    exit: { x: 1152, y: 379, w: 56, h: 84 },
    platforms: [
      { x: 36, y: 540, w: 264, h: 180, surface: 'snow' },
      { x: 356, y: 560, w: 324, h: 160, surface: 'metal' },
      { x: 386, y: 468, w: 185, h: 16, surface: 'metal', oneWay: true },
      { x: 882, y: 463, w: 190, h: 257, surface: 'ice' },
      { x: 1072, y: 463, w: 172, h: 257, surface: 'snow' },
    ],
    movingPlatforms: [],
    assemblies: [
      {
        id: 'asm-1',
        unitCode: 'B-01 // HEAT EXPANSION',
        x: 590,
        y: 560,
        bridgeId: 'br-1',
        neutralTemperature: 50,
        minimumAngle: -35,
        maximumAngle: 35,
        bendCoefficient: 25 / 18,
        ambientTemp: 34,
        startTemp: 44,
        heatRate: 32,
        coolRate: 32,
        driftRate: 1.1,
        targetTemp: 68,
        tempTolerance: 2.0,
        targetAngle: 25,
        angleTolerance: 1.5,
        stabilizationDuration: 0.6,
      },
    ],
    bridges: [
      {
        id: 'br-1',
        assemblyId: 'asm-1',
        pivotX: 680,
        pivotY: 560,
        length: 230,
        thickness: 16,
        facing: 1,
      },
    ],
    cornices: [],
    conduits: [
      { points: [[590, 528], [590, 560], [680, 560]], assemblyId: 'asm-1' },
      { points: [[882, 463], [1152, 463], [1152, 420]], assemblyId: 'asm-1' },
    ],
    crystals: [
      { x: 75, y: 540, scale: 1.0 },
      { x: 330, y: 560, scale: 0.85 },
      { x: 960, y: 463, scale: 1.15 },
      { x: 1218, y: 463, scale: 0.9 },
    ],
    icicles: [
      { x: 160, y: 0, len: 54 },
      { x: 430, y: 0, len: 42 },
      { x: 760, y: 0, len: 68 },
      { x: 1030, y: 0, len: 48 },
    ],
    hints: [
      { x: 165, y: 455, text: 'A / D to Move • SPACE to Jump', condition: 'unlatched:asm-1' },
      { x: 525, y: 428, text: 'Press E at Console • Hold Q Heat / R Cool • E Latch', condition: 'unlatched:asm-1' },
      { x: 985, y: 405, text: 'Caution: Glacial Ice Surface', condition: 'latched:asm-1' },
    ],
  },
  {
    index: 1,
    code: 'SECTOR 02 // EXPOSED ALPINE CROSSING',
    name: 'THE LAST THERMAL CYCLE',
    introDesc:
      'Traverse the storm ridge. Align two opposing bimetallic circuits—one heated, one cryogenically cooled—while dodging shearing snow cornices and your three-second shadow.',
    backgroundKey: 'alpine',
    stormIntensity: 0.85,
    snowCount: 115,
    windSpeed: 68,
    spawn: { x: 72, y: 550 },
    exit: { x: 425, y: 284, w: 56, h: 84 },
    platforms: [
      { x: 20, y: 600, w: 170, h: 120, surface: 'snow' },
      { x: 440, y: 580, w: 220, h: 140, surface: 'metal' },
      { x: 822, y: 492, w: 206, h: 228, surface: 'ice' },
      { x: 830, y: 295, w: 206, h: 24, surface: 'metal', oneWay: true },
      { x: 392, y: 368, w: 242, h: 28, surface: 'snow', oneWay: true },
    ],
    movingPlatforms: [
      {
        id: 'mp-1',
        x: 220,
        y: 586,
        w: 105,
        h: 18,
        surface: 'ice',
        oneWay: true,
        axis: 'x',
        range: 95,
        speed: 0.72,
      },
      {
        id: 'mp-2',
        x: 1066,
        y: 486,
        w: 106,
        h: 18,
        surface: 'ice',
        oneWay: true,
        axis: 'y',
        range: -158,
        speed: 0.65,
      },
    ],
    assemblies: [
      {
        id: 'asm-2a',
        unitCode: 'C-01 // HIGH-HEAT SPAN',
        x: 600,
        y: 580,
        bridgeId: 'br-2a',
        neutralTemperature: 50,
        minimumAngle: -35,
        maximumAngle: 35,
        bendCoefficient: 1.25,
        ambientTemp: 26,
        startTemp: 40,
        heatRate: 30,
        coolRate: 30,
        driftRate: 1.4,
        targetTemp: 72,
        tempTolerance: 1.8,
        targetAngle: 27.5,
        angleTolerance: 1.5,
        stabilizationDuration: 0.7,
      },
      {
        id: 'asm-2b',
        unitCode: 'C-02 // CRYO-COOL RETURN',
        x: 966,
        y: 295,
        bridgeId: 'br-2b',
        neutralTemperature: 50,
        minimumAngle: -35,
        maximumAngle: 35,
        bendCoefficient: 1.0,
        ambientTemp: 62,
        startTemp: 54,
        heatRate: 28,
        coolRate: 32,
        driftRate: 1.6,
        targetTemp: 30,
        tempTolerance: 1.6,
        targetAngle: -20,
        angleTolerance: 1.4,
        stabilizationDuration: 0.75,
      },
    ],
    bridges: [
      {
        id: 'br-2a',
        assemblyId: 'asm-2a',
        pivotX: 660,
        pivotY: 580,
        length: 190,
        thickness: 16,
        facing: 1,
      },
      {
        id: 'br-2b',
        assemblyId: 'asm-2b',
        pivotX: 830,
        pivotY: 295,
        length: 215,
        thickness: 16,
        facing: -1,
      },
    ],
    cornices: [
      {
        id: 'cor-1',
        x: 475,
        anchorY: 396,
        w: 76,
        h: 30,
        impactY: 580,
        stableDuration: 2.3,
        warningDuration: 1.4,
        crackingDuration: 1.1,
        shearingDuration: 0.25,
        unsafeDuration: 1.1,
        recoveryDuration: 1.6,
        initialOffset: 0.4,
      },
      {
        id: 'cor-2',
        x: 855,
        anchorY: 88,
        w: 74,
        h: 30,
        impactY: 295,
        stableDuration: 2.5,
        warningDuration: 1.5,
        crackingDuration: 1.1,
        shearingDuration: 0.25,
        unsafeDuration: 1.05,
        recoveryDuration: 1.6,
        initialOffset: 1.6,
      },
    ],
    conduits: [
      { points: [[600, 548], [600, 580], [660, 580]], assemblyId: 'asm-2a' },
      { points: [[966, 265], [966, 295], [830, 295]], assemblyId: 'asm-2b' },
      { points: [[634, 368], [453, 368], [453, 326]], assemblyId: 'asm-2b' },
    ],
    crystals: [
      { x: 52, y: 600, scale: 0.95 },
      { x: 920, y: 492, scale: 1.1 },
      { x: 580, y: 368, scale: 0.85 },
    ],
    icicles: [
      { x: 110, y: 0, len: 52 },
      { x: 380, y: 0, len: 38 },
      { x: 640, y: 0, len: 46 },
      { x: 1140, y: 0, len: 64 },
    ],
    hints: [
      { x: 545, y: 505, text: 'Watch Overhead Cornices', condition: 'unlatched:asm-2a' },
      { x: 960, y: 222, text: 'Geothermal Vent! Press R to COOL to 30°C', condition: 'unlatched:asm-2b' },
    ],
  },
];

export class LevelInstance {
  constructor(def) {
    this.def = def;
    this.index = def.index;
    this.code = def.code;
    this.name = def.name;
    this.introDesc = def.introDesc;
    this.backgroundKey = def.backgroundKey;
    this.stormIntensity = def.stormIntensity;
    this.snowCount = def.snowCount;
    this.windSpeed = def.windSpeed;
    this.spawn = { ...def.spawn };
    this.exit = { ...def.exit };
    this.platforms = def.platforms.map((p) => ({ ...p }));
    this.conduits = def.conduits;
    this.crystals = def.crystals;
    this.icicles = def.icicles;
    this.hints = def.hints || [];

    this.movingPlatforms = def.movingPlatforms.map((mp) => ({
      ...mp,
      baseX: mp.x,
      baseY: mp.y,
      dx: 0,
      dy: 0,
      phase: 0,
      isMoving: true,
    }));

    this.assemblies = def.assemblies.map((a) => new ThermalAssembly(a));
    this.bridges = def.bridges.map((b) => new CrevasseBridge(b));
    this.cornices = def.cornices.map((c) => new SnowCornice(c));
    this.elapsed = 0;

    this.reset();
  }

  reset() {
    this.elapsed = 0;
    for (const mp of this.movingPlatforms) {
      mp.x = mp.baseX;
      mp.y = mp.baseY;
      mp.dx = 0;
      mp.dy = 0;
      mp.phase = 0;
    }
    for (const asm of this.assemblies) asm.reset();
    for (const br of this.bridges) {
      const asm = this.getAssembly(br.assemblyId);
      br.reset(asm);
    }
    for (const cor of this.cornices) cor.reset();
  }

  getAssembly(id) {
    return this.assemblies.find((a) => a.id === id) || null;
  }

  getBridge(id) {
    return this.bridges.find((b) => b.id === id) || null;
  }

  getNearbyAssembly(player, maxDist = 56) {
    const px = player.x + player.w * 0.5;
    const py = player.y + player.h * 0.5;
    let best = null;
    let bestDist = Infinity;
    for (const asm of this.assemblies) {
      const dist = Math.hypot(px - asm.x, py - (asm.y - 26));
      if (dist <= maxDist && dist < bestDist) {
        best = asm;
        bestDist = dist;
      }
    }
    return best;
  }

  allLatched() {
    return this.assemblies.every((a) => a.latched);
  }

  update(dt, activeAssembly, { heatInput, coolInput, particles, audio }) {
    this.elapsed += dt;

    // Update moving platforms
    for (const mp of this.movingPlatforms) {
      const prevX = mp.x;
      const prevY = mp.y;
      mp.phase += dt * mp.speed;
      const wave = 0.5 - 0.5 * Math.cos(mp.phase * Math.PI);
      if (mp.axis === 'x') {
        mp.x = mp.baseX + mp.range * wave;
      } else {
        mp.y = mp.baseY + mp.range * wave;
      }
      mp.dx = mp.x - prevX;
      mp.dy = mp.y - prevY;
    }

    // Update thermal assemblies & bridges
    for (const asm of this.assemblies) {
      const isFocused = activeAssembly && activeAssembly.id === asm.id;
      asm.update(dt, {
        heatInput: isFocused ? heatInput : false,
        coolInput: isFocused ? coolInput : false,
        particles,
        audio,
        timeSec: this.elapsed,
      });
      const br = this.getBridge(asm.bridgeId);
      if (br) br.update(dt, asm);
    }

    // Update shearing snow cornices
    for (const cor of this.cornices) {
      cor.update(dt, particles, audio);
    }
  }
}
