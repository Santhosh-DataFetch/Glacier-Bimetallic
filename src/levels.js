import { ThermalAssembly } from './thermal.js';
import { CrevasseBridge } from './bridge.js';
import { SnowCornice } from './cornice.js';

/** Campaign definitions for Sectors 01 through 05 in Glacier Bimetallic. */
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
  {
    index: 2,
    code: 'SECTOR 03 // CRYOGENIC CONDUIT VAULT',
    name: 'THE ABYSSAL RELAY',
    introDesc:
      'Descend into the subterranean tank vault. Chill the first conduit to drop into the sump basin, ride the cryo-lift upward, and heat the sky-bridge to reach the upper gallery.',
    backgroundKey: 'vault',
    stormIntensity: 0.45,
    snowCount: 75,
    windSpeed: 28,
    spawn: { x: 75, y: 550 },
    exit: { x: 425, y: 126, w: 56, h: 84 },
    vents: [{ x: 612, y: 575 }],
    platforms: [
      { x: 24, y: 600, w: 174, h: 120, surface: 'snow' },
      { x: 420, y: 575, w: 220, h: 145, surface: 'metal' },
      { x: 805, y: 632, w: 228, h: 88, surface: 'ice' },
      { x: 830, y: 310, w: 205, h: 24, surface: 'metal', oneWay: true },
      { x: 390, y: 210, w: 256, h: 26, surface: 'snow', oneWay: true },
    ],
    movingPlatforms: [
      {
        id: 'mp-3a',
        x: 224,
        y: 586,
        w: 102,
        h: 18,
        surface: 'ice',
        oneWay: true,
        axis: 'x',
        range: 82,
        speed: 0.78,
      },
      {
        id: 'mp-3b',
        x: 1068,
        y: 618,
        w: 104,
        h: 18,
        surface: 'ice',
        oneWay: true,
        axis: 'y',
        range: -280,
        speed: 0.58,
      },
    ],
    assemblies: [
      {
        id: 'asm-3a',
        unitCode: 'V-01 // CRYO-DROP BRIDGE',
        x: 585,
        y: 575,
        bridgeId: 'br-3a',
        neutralTemperature: 50,
        minimumAngle: -35,
        maximumAngle: 35,
        bendCoefficient: 1.0,
        ambientTemp: 58,
        startTemp: 54,
        heatRate: 30,
        coolRate: 34,
        driftRate: 1.5,
        targetTemp: 32,
        tempTolerance: 1.6,
        targetAngle: -18,
        angleTolerance: 1.4,
        stabilizationDuration: 0.7,
      },
      {
        id: 'asm-3b',
        unitCode: 'V-02 // THERMAL ASCENT',
        x: 970,
        y: 310,
        bridgeId: 'br-3b',
        neutralTemperature: 50,
        minimumAngle: -35,
        maximumAngle: 35,
        bendCoefficient: 1.15,
        ambientTemp: 24,
        startTemp: 38,
        heatRate: 32,
        coolRate: 30,
        driftRate: 1.5,
        targetTemp: 74,
        tempTolerance: 1.6,
        targetAngle: 27.6,
        angleTolerance: 1.5,
        stabilizationDuration: 0.7,
      },
    ],
    bridges: [
      {
        id: 'br-3a',
        assemblyId: 'asm-3a',
        pivotX: 640,
        pivotY: 575,
        length: 185,
        thickness: 16,
        facing: 1,
      },
      {
        id: 'br-3b',
        assemblyId: 'asm-3b',
        pivotX: 830,
        pivotY: 310,
        length: 215,
        thickness: 16,
        facing: -1,
      },
    ],
    cornices: [
      {
        id: 'cor-3a',
        x: 448,
        anchorY: 382,
        w: 74,
        h: 30,
        impactY: 575,
        stableDuration: 2.2,
        warningDuration: 1.35,
        crackingDuration: 1.05,
        shearingDuration: 0.25,
        unsafeDuration: 1.05,
        recoveryDuration: 1.5,
        initialOffset: 0.3,
      },
      {
        id: 'cor-3b',
        x: 855,
        anchorY: 105,
        w: 74,
        h: 30,
        impactY: 310,
        stableDuration: 2.4,
        warningDuration: 1.4,
        crackingDuration: 1.1,
        shearingDuration: 0.25,
        unsafeDuration: 1.05,
        recoveryDuration: 1.5,
        initialOffset: 1.5,
      },
    ],
    conduits: [
      { points: [[585, 543], [585, 575], [640, 575]], assemblyId: 'asm-3a' },
      { points: [[970, 278], [970, 310], [830, 310]], assemblyId: 'asm-3b' },
      { points: [[640, 210], [453, 210], [453, 168]], assemblyId: 'asm-3b' },
    ],
    crystals: [
      { x: 54, y: 600, scale: 1.0 },
      { x: 930, y: 632, scale: 1.15 },
      { x: 590, y: 210, scale: 0.9 },
    ],
    icicles: [
      { x: 140, y: 0, len: 56 },
      { x: 520, y: 0, len: 42 },
      { x: 760, y: 0, len: 62 },
      { x: 1120, y: 0, len: 50 },
    ],
    hints: [
      { x: 550, y: 495, text: 'Cool V-01 to 32°C (-18°) to Descend', condition: 'unlatched:asm-3a' },
      { x: 965, y: 236, text: 'Heat V-02 to 74°C (+27.6°) for Upper Gallery', condition: 'unlatched:asm-3b' },
    ],
  },
  {
    index: 3,
    code: 'SECTOR 04 // SUSPENDED AURORA RIFT',
    name: 'THE PENDULUM CHASM',
    introDesc:
      'Cross the shattered suspension bridges above the aurora rift. Synchronize three bimetallic spans across a diagonal ice shuttle while dodging relentless chasm cornices.',
    backgroundKey: 'chasm',
    stormIntensity: 0.92,
    snowCount: 125,
    windSpeed: 76,
    spawn: { x: 62, y: 280 },
    exit: { x: 440, y: 54, w: 56, h: 84 },
    vents: [{ x: 932, y: 455 }],
    platforms: [
      { x: 24, y: 330, w: 145, h: 390, surface: 'snow' },
      { x: 326, y: 270, w: 170, h: 26, surface: 'ice', oneWay: true },
      { x: 740, y: 455, w: 220, h: 265, surface: 'metal' },
      { x: 1122, y: 517, w: 136, h: 203, surface: 'snow' },
      { x: 805, y: 195, w: 185, h: 24, surface: 'metal', oneWay: true },
      { x: 410, y: 138, w: 225, h: 24, surface: 'snow', oneWay: true },
    ],
    movingPlatforms: [
      {
        id: 'mp-4a',
        x: 522,
        y: 276,
        w: 100,
        h: 18,
        surface: 'ice',
        oneWay: true,
        axis: 'xy',
        rangeX: 96,
        rangeY: 148,
        speed: 0.68,
      },
      {
        id: 'mp-4b',
        x: 1008,
        y: 500,
        w: 96,
        h: 18,
        surface: 'ice',
        oneWay: true,
        axis: 'y',
        range: -272,
        speed: 0.7,
      },
    ],
    assemblies: [
      {
        id: 'asm-4a',
        unitCode: 'P-01 // RIFT SPANNER',
        x: 126,
        y: 330,
        bridgeId: 'br-4a',
        neutralTemperature: 50,
        minimumAngle: -35,
        maximumAngle: 35,
        bendCoefficient: 1.25,
        ambientTemp: 22,
        startTemp: 36,
        heatRate: 34,
        coolRate: 32,
        driftRate: 1.5,
        targetTemp: 66,
        tempTolerance: 1.6,
        targetAngle: 20,
        angleTolerance: 1.4,
        stabilizationDuration: 0.65,
      },
      {
        id: 'asm-4b',
        unitCode: 'P-02 // CRYO-DROPPER',
        x: 900,
        y: 455,
        bridgeId: 'br-4b',
        neutralTemperature: 50,
        minimumAngle: -35,
        maximumAngle: 35,
        bendCoefficient: 1.25,
        ambientTemp: 66,
        startTemp: 60,
        heatRate: 30,
        coolRate: 34,
        driftRate: 1.7,
        targetTemp: 34,
        tempTolerance: 1.5,
        targetAngle: -20,
        angleTolerance: 1.4,
        stabilizationDuration: 0.7,
      },
      {
        id: 'asm-4c',
        unitCode: 'P-03 // SKYWAY EQUILIBRIUM',
        x: 935,
        y: 195,
        bridgeId: 'br-4c',
        neutralTemperature: 50,
        minimumAngle: -35,
        maximumAngle: 35,
        bendCoefficient: 1.5,
        ambientTemp: 28,
        startTemp: 40,
        heatRate: 32,
        coolRate: 32,
        driftRate: 1.5,
        targetTemp: 62,
        tempTolerance: 1.5,
        targetAngle: 18,
        angleTolerance: 1.4,
        stabilizationDuration: 0.7,
      },
    ],
    bridges: [
      {
        id: 'br-4a',
        assemblyId: 'asm-4a',
        pivotX: 169,
        pivotY: 330,
        length: 175,
        thickness: 16,
        facing: 1,
      },
      {
        id: 'br-4b',
        assemblyId: 'asm-4b',
        pivotX: 960,
        pivotY: 455,
        length: 180,
        thickness: 16,
        facing: 1,
      },
      {
        id: 'br-4c',
        assemblyId: 'asm-4c',
        pivotX: 805,
        pivotY: 195,
        length: 185,
        thickness: 16,
        facing: -1,
      },
    ],
    cornices: [
      {
        id: 'cor-4a',
        x: 334,
        anchorY: 112,
        w: 68,
        h: 28,
        impactY: 270,
        stableDuration: 2.1,
        warningDuration: 1.35,
        crackingDuration: 1.0,
        shearingDuration: 0.25,
        unsafeDuration: 1.0,
        recoveryDuration: 1.5,
        initialOffset: 0.5,
      },
      {
        id: 'cor-4b',
        x: 765,
        anchorY: 235,
        w: 72,
        h: 30,
        impactY: 455,
        stableDuration: 2.2,
        warningDuration: 1.35,
        crackingDuration: 1.05,
        shearingDuration: 0.25,
        unsafeDuration: 1.05,
        recoveryDuration: 1.5,
        initialOffset: 1.4,
      },
    ],
    conduits: [
      { points: [[126, 298], [126, 330], [169, 330]], assemblyId: 'asm-4a' },
      { points: [[900, 423], [900, 455], [960, 455]], assemblyId: 'asm-4b' },
      { points: [[935, 163], [935, 195], [805, 195]], assemblyId: 'asm-4c' },
      { points: [[635, 138], [468, 138], [468, 96]], assemblyId: 'asm-4c' },
    ],
    crystals: [
      { x: 48, y: 330, scale: 0.9 },
      { x: 462, y: 270, scale: 0.95 },
      { x: 1185, y: 517, scale: 1.05 },
      { x: 585, y: 138, scale: 0.85 },
    ],
    icicles: [
      { x: 95, y: 0, len: 48 },
      { x: 260, y: 0, len: 40 },
      { x: 690, y: 0, len: 55 },
      { x: 1090, y: 0, len: 64 },
    ],
    hints: [
      { x: 135, y: 230, text: 'Heat P-01 to 66°C (+20°)', condition: 'unlatched:asm-4a' },
      { x: 860, y: 375, text: 'Cool P-02 to 34°C (-20°)', condition: 'unlatched:asm-4b' },
      { x: 905, y: 125, text: 'Heat P-03 to 62°C (+18°)', condition: 'unlatched:asm-4c' },
    ],
  },
  {
    index: 4,
    code: 'SECTOR 05 // GLACIAL REACTOR CORE',
    name: 'CORE ZERO OVERDRIVE',
    introDesc:
      'Final extraction through the buried bimetallic turbine heart. Survive extreme thermal swings, three staggered shearing cornices, and your relentless three-second echo.',
    backgroundKey: 'core',
    stormIntensity: 1.0,
    snowCount: 135,
    windSpeed: 84,
    spawn: { x: 62, y: 540 },
    exit: { x: 535, y: 69, w: 56, h: 84 },
    vents: [{ x: 942, y: 472 }],
    platforms: [
      { x: 24, y: 590, w: 156, h: 130, surface: 'metal' },
      { x: 345, y: 498, w: 210, h: 222, surface: 'ice' },
      { x: 760, y: 472, w: 200, h: 248, surface: 'metal' },
      { x: 1104, y: 538, w: 58, h: 182, surface: 'snow' },
      { x: 920, y: 230, w: 218, h: 24, surface: 'metal', oneWay: true },
      { x: 500, y: 153, w: 236, h: 26, surface: 'snow', oneWay: true },
    ],
    movingPlatforms: [
      {
        id: 'mp-5a',
        x: 585,
        y: 486,
        w: 98,
        h: 18,
        surface: 'ice',
        oneWay: true,
        axis: 'x',
        range: 72,
        speed: 0.85,
      },
      {
        id: 'mp-5b',
        x: 1168,
        y: 528,
        w: 94,
        h: 18,
        surface: 'ice',
        oneWay: true,
        axis: 'y',
        range: -270,
        speed: 0.78,
      },
    ],
    assemblies: [
      {
        id: 'asm-5a',
        unitCode: 'CORE-01 // IGNITION SPAN',
        x: 135,
        y: 590,
        bridgeId: 'br-5a',
        neutralTemperature: 50,
        minimumAngle: -35,
        maximumAngle: 35,
        bendCoefficient: 1.0,
        ambientTemp: 18,
        startTemp: 32,
        heatRate: 36,
        coolRate: 34,
        driftRate: 1.7,
        targetTemp: 78,
        tempTolerance: 1.5,
        targetAngle: 28,
        angleTolerance: 1.4,
        stabilizationDuration: 0.65,
      },
      {
        id: 'asm-5b',
        unitCode: 'CORE-02 // CRYO-QUENCH',
        x: 912,
        y: 472,
        bridgeId: 'br-5b',
        neutralTemperature: 50,
        minimumAngle: -35,
        maximumAngle: 35,
        bendCoefficient: 0.9,
        ambientTemp: 72,
        startTemp: 68,
        heatRate: 32,
        coolRate: 36,
        driftRate: 1.9,
        targetTemp: 24,
        tempTolerance: 1.5,
        targetAngle: -23.4,
        angleTolerance: 1.4,
        stabilizationDuration: 0.7,
      },
      {
        id: 'asm-5c',
        unitCode: 'CORE-03 // OVERDRIVE LOCK',
        x: 1075,
        y: 230,
        bridgeId: 'br-5c',
        neutralTemperature: 50,
        minimumAngle: -35,
        maximumAngle: 35,
        bendCoefficient: 1.1,
        ambientTemp: 25,
        startTemp: 42,
        heatRate: 34,
        coolRate: 34,
        driftRate: 1.6,
        targetTemp: 70,
        tempTolerance: 1.4,
        targetAngle: 22,
        angleTolerance: 1.3,
        stabilizationDuration: 0.75,
      },
    ],
    bridges: [
      {
        id: 'br-5a',
        assemblyId: 'asm-5a',
        pivotX: 180,
        pivotY: 590,
        length: 195,
        thickness: 16,
        facing: 1,
      },
      {
        id: 'br-5b',
        assemblyId: 'asm-5b',
        pivotX: 960,
        pivotY: 472,
        length: 165,
        thickness: 16,
        facing: 1,
      },
      {
        id: 'br-5c',
        assemblyId: 'asm-5c',
        pivotX: 920,
        pivotY: 230,
        length: 205,
        thickness: 16,
        facing: -1,
      },
    ],
    cornices: [
      {
        id: 'cor-5a',
        x: 365,
        anchorY: 310,
        w: 72,
        h: 30,
        impactY: 498,
        stableDuration: 2.0,
        warningDuration: 1.3,
        crackingDuration: 1.0,
        shearingDuration: 0.25,
        unsafeDuration: 1.0,
        recoveryDuration: 1.4,
        initialOffset: 0.2,
      },
      {
        id: 'cor-5b',
        x: 785,
        anchorY: 280,
        w: 72,
        h: 30,
        impactY: 472,
        stableDuration: 2.1,
        warningDuration: 1.3,
        crackingDuration: 1.0,
        shearingDuration: 0.25,
        unsafeDuration: 1.0,
        recoveryDuration: 1.4,
        initialOffset: 1.1,
      },
      {
        id: 'cor-5c',
        x: 945,
        anchorY: 68,
        w: 72,
        h: 28,
        impactY: 230,
        stableDuration: 2.2,
        warningDuration: 1.35,
        crackingDuration: 1.0,
        shearingDuration: 0.25,
        unsafeDuration: 1.0,
        recoveryDuration: 1.5,
        initialOffset: 1.9,
      },
    ],
    conduits: [
      { points: [[135, 558], [135, 590], [180, 590]], assemblyId: 'asm-5a' },
      { points: [[912, 440], [912, 472], [960, 472]], assemblyId: 'asm-5b' },
      { points: [[1075, 198], [1075, 230], [920, 230]], assemblyId: 'asm-5c' },
      { points: [[736, 153], [563, 153], [563, 111]], assemblyId: 'asm-5c' },
    ],
    crystals: [
      { x: 490, y: 498, scale: 1.15 },
      { x: 1132, y: 538, scale: 0.85 },
      { x: 690, y: 153, scale: 0.9 },
    ],
    icicles: [
      { x: 120, y: 0, len: 54 },
      { x: 350, y: 0, len: 44 },
      { x: 750, y: 0, len: 60 },
      { x: 1180, y: 0, len: 58 },
    ],
    hints: [
      { x: 125, y: 500, text: 'Ignite CORE-01 to 78°C (+28°)', condition: 'unlatched:asm-5a' },
      { x: 870, y: 396, text: 'Reactor Exhaust! Cool CORE-02 to 24°C', condition: 'unlatched:asm-5b' },
      { x: 1035, y: 160, text: 'Final Circuit: Heat CORE-03 to 70°C', condition: 'unlatched:asm-5c' },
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
    this.vents = def.vents || [];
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
      } else if (mp.axis === 'xy') {
        mp.x = mp.baseX + (mp.rangeX || 0) * wave;
        mp.y = mp.baseY + (mp.rangeY || 0) * wave;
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
