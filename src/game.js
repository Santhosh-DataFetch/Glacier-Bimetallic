import { InputManager } from './input.js';
import { AudioSystem } from './audio.js';
import { ParticleSystem } from './particles.js';
import { Renderer } from './renderer.js';
import { Player } from './player.js';
import { ThreeSecondShadow } from './shadow.js';
import { LEVEL_DEFINITIONS, LevelInstance } from './levels.js';
import { GAME_STATES, SceneTransition } from './scenes.js';
import { UIController } from './ui.js';
import { aabbOverlap } from './physics.js';

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.input = new InputManager(canvas);
    this.audio = new AudioSystem();
    this.particles = new ParticleSystem();
    this.renderer = new Renderer(canvas);
    this.player = new Player();
    this.shadow = new ThreeSecondShadow(3.0);
    this.transition = new SceneTransition(document.getElementById('transition-veil'));
    this.ui = new UIController(this);

    this.state = GAME_STATES.BOOT;
    this.currentLevelIndex = 0;
    this.level = null;
    this.activeAssembly = null;
    this.nearbyAssembly = null;

    this.unlockedLevelIndex = this._loadUnlockedLevel();
    this.completedLevels = new Set();
    this.levelRetries = LEVEL_DEFINITIONS.map(() => 0);
    this.levelBestTimes = LEVEL_DEFINITIONS.map(() => 0);

    this.timeSec = 0;
    this.deathCooldown = 0;
    this.exitLockedHintTimer = 0;
    this._lastTimestamp = 0;
    this._rafId = null;

    this._setupResize();
  }

  _loadUnlockedLevel() {
    try {
      const saved = Number(localStorage.getItem('glacier_bimetallic_unlocked') || '0');
      return Number.isFinite(saved) ? Math.max(0, Math.min(LEVEL_DEFINITIONS.length - 1, saved)) : 0;
    } catch {
      return 0;
    }
  }

  _saveUnlockedLevel(idx) {
    try {
      localStorage.setItem('glacier_bimetallic_unlocked', String(idx));
    } catch {
      // Ignore storage restrictions
    }
  }

  _setupResize() {
    const applyDPR = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(1280 * dpr);
      const targetH = Math.round(720 * dpr);
      if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
        this.canvas.width = targetW;
        this.canvas.height = targetH;
      }
      this.renderer.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    applyDPR();
    window.addEventListener('resize', applyDPR);
  }

  boot() {
    this.particles.initSnow(70, 20);
    this._setState(GAME_STATES.TITLE);
    this._lastTimestamp = performance.now();
    const tick = (now) => {
      const rawDt = (now - this._lastTimestamp) / 1000;
      this._lastTimestamp = now;
      const dt = Math.min(0.05, Math.max(0.0001, rawDt));
      this.update(dt);
      this.render();
      this.input.endFrame();
      this._rafId = requestAnimationFrame(tick);
    };
    this._rafId = requestAnimationFrame(tick);
  }

  _setState(nextState) {
    this.state = nextState;
    this.ui.syncState(nextState);
  }

  startLevel(index) {
    this.audio.unlock();
    this.transition.run(() => {
      this._loadLevel(index);
      this._setState(GAME_STATES.LEVEL_INTRO);
    });
  }

  _loadLevel(index) {
    this.currentLevelIndex = index;
    const def = LEVEL_DEFINITIONS[index];
    this.level = new LevelInstance(def);
    this.player.reset(this.level.spawn.x, this.level.spawn.y);
    this.shadow.reset();
    this.activeAssembly = null;
    this.nearbyAssembly = null;
    this.exitLockedHintTimer = 0;

    this.particles.clearTransient();
    this.particles.initSnow(this.level.snowCount, this.level.windSpeed);
    this.audio.setStormIntensity(this.level.stormIntensity);
    this.ui.configureIntro(this.level);
  }

  beginActivePlay() {
    if (this.state === GAME_STATES.LEVEL_INTRO) {
      this._setState(GAME_STATES.PLAYING);
    }
  }

  restartCurrentLevel() {
    this.audio.unlock();
    if (this.state === GAME_STATES.PLAYER_DEAD) {
      this.levelRetries[this.currentLevelIndex] += 1;
    }
    this._loadLevel(this.currentLevelIndex);
    this._setState(GAME_STATES.PLAYING);
  }

  returnToTitle() {
    this.transition.run(() => {
      this.activeAssembly = null;
      this.player.isInteracting = false;
      this.particles.clearTransient();
      this.particles.initSnow(70, 20);
      this.audio.setStormIntensity(0.2);
      this._setState(GAME_STATES.TITLE);
    });
  }

  togglePause() {
    if (this.state === GAME_STATES.PLAYING || this.state === GAME_STATES.INTERACTING) {
      this._prePauseState = this.state;
      this._setState(GAME_STATES.PAUSED);
    } else if (this.state === GAME_STATES.PAUSED) {
      const resumeTo = this._prePauseState === GAME_STATES.INTERACTING
        ? GAME_STATES.INTERACTING
        : GAME_STATES.PLAYING;
      this._setState(resumeTo);
    }
  }

  openInteraction(asm) {
    if (!asm || asm.latched) return;
    this.activeAssembly = asm;
    this.player.isInteracting = true;
    this.player.vx = 0;
    this.player.facing = asm.x >= this.player.x + this.player.w * 0.5 ? 1 : -1;
    this.audio.playInteractOpen();
    this._setState(GAME_STATES.INTERACTING);
  }

  closeInteraction() {
    if (this.state !== GAME_STATES.INTERACTING) return;
    this.activeAssembly = null;
    this.player.isInteracting = false;
    this.audio.playInteractClose();
    this._setState(GAME_STATES.PLAYING);
  }

  tryLatchActiveAssembly() {
    if (!this.activeAssembly) return false;
    const br = this.level.getBridge(this.activeAssembly.bridgeId);
    const ok = this.activeAssembly.tryActivateLatch(br, this.particles, this.audio);
    if (ok) {
      this.activeAssembly = null;
      this.player.isInteracting = false;
      this._setState(GAME_STATES.PLAYING);
    }
    return ok;
  }

  _triggerDefeat(title, reason) {
    if (this.state === GAME_STATES.PLAYER_DEAD) return;
    this.activeAssembly = null;
    this.player.isInteracting = false;
    this.player.dead = true;
    this.deathCooldown = 0.35;
    this.particles.triggerShake(9, 0.35);
    this.particles.emitCopperSparks(this.player.x + this.player.w * 0.5, this.player.y + 24, 14);
    this.audio.playDefeat();
    this.ui.showDefeat(title, reason);
    this._setState(GAME_STATES.PLAYER_DEAD);
  }

  _triggerLevelWin() {
    const idx = this.currentLevelIndex;
    this.completedLevels.add(idx);
    if (idx + 1 > this.unlockedLevelIndex && idx + 1 < LEVEL_DEFINITIONS.length) {
      this.unlockedLevelIndex = idx + 1;
      this._saveUnlockedLevel(this.unlockedLevelIndex);
    }
    this.levelBestTimes[idx] = this.level.elapsed;
    this.activeAssembly = null;
    this.player.isInteracting = false;
    this.audio.playVictory();

    const totalLatches = this.level.assemblies.length;
    if (idx === LEVEL_DEFINITIONS.length - 1) {
      const totalTime = this.levelBestTimes.reduce((acc, v) => acc + v, 0);
      const totalCircuits = LEVEL_DEFINITIONS.reduce((acc, d) => acc + d.assemblies.length, 0);
      const totalRetries = this.levelRetries.reduce((acc, v) => acc + v, 0);
      this.ui.showGameComplete(totalTime, totalCircuits, totalRetries);
      this._setState(GAME_STATES.GAME_COMPLETE);
    } else {
      this.ui.showLevelComplete(
        this.level.elapsed,
        totalLatches,
        totalLatches,
        this.levelRetries[idx],
        idx + 2
      );
      this._setState(GAME_STATES.LEVEL_COMPLETE);
    }
  }

  update(dt) {
    this.timeSec += dt;

    if (this.state === GAME_STATES.TITLE) {
      this.particles.update(dt, this.timeSec);
      return;
    }

    if (this.state === GAME_STATES.LEVEL_INTRO) {
      this.particles.update(dt, this.timeSec);
      if (this.input.anyMovementKeyPressed() || this.input.wasPressed('Enter')) {
        this.audio.unlock();
        this.beginActivePlay();
      }
      if (this.input.wasPressed('Escape')) {
        this.togglePause();
      }
      return;
    }

    if (this.state === GAME_STATES.PAUSED) {
      if (this.input.wasPressed('Escape', 'KeyP')) {
        this.togglePause();
      }
      return;
    }

    if (this.state === GAME_STATES.PLAYER_DEAD) {
      this.deathCooldown = Math.max(0, this.deathCooldown - dt);
      this.player.update(dt, this.input, this.level, this.particles, this.audio);
      this.particles.update(dt, this.timeSec);
      if (this.deathCooldown <= 0 && this.input.wasPressed('Enter', 'Space', 'KeyR')) {
        this.restartCurrentLevel();
      }
      return;
    }

    if (this.state === GAME_STATES.LEVEL_COMPLETE || this.state === GAME_STATES.GAME_COMPLETE) {
      this.particles.update(dt, this.timeSec);
      return;
    }

    // Active gameplay states: PLAYING or INTERACTING
    if (this.input.wasPressed('Escape')) {
      if (this.state === GAME_STATES.INTERACTING) {
        this.closeInteraction();
      } else {
        this.togglePause();
      }
      return;
    }

    if (this.state === GAME_STATES.PLAYING && this.input.wasPressed('KeyP')) {
      this.togglePause();
      return;
    }

    if (this.state === GAME_STATES.PLAYING && this.input.wasPressed('Backspace')) {
      this.restartCurrentLevel();
      return;
    }

    // Allow instant escape from interaction panel by pressing movement keys so the player is never trapped by the 3s shadow
    if (this.state === GAME_STATES.INTERACTING && this.input.anyMovementKeyPressed()) {
      this.closeInteraction();
    }

    const heatInput =
      this.state === GAME_STATES.INTERACTING &&
      (this.input.isDown('KeyQ') || this.ui.mouseHeatHeld);
    const coolInput =
      this.state === GAME_STATES.INTERACTING &&
      (this.input.isDown('KeyR') || this.ui.mouseCoolHeld);

    // Update level (moving platforms, thermal assemblies, bridges, cornices)
    this.level.update(dt, this.activeAssembly, {
      heatInput,
      coolInput,
      particles: this.particles,
      audio: this.audio,
    });

    // Update player
    this.player.update(dt, this.input, this.level, this.particles, this.audio);

    // Update 3-second shadow
    this.shadow.update(dt, this.player, this.particles, this.audio);

    // Update particles & snow
    this.particles.update(dt, this.timeSec);

    if (this.exitLockedHintTimer > 0) {
      this.exitLockedHintTimer = Math.max(0, this.exitLockedHintTimer - dt);
    }

    // Proximity to thermal assembly
    this.nearbyAssembly = this.level.getNearbyAssembly(this.player, 58);

    // Keyboard & mouse interaction with thermal assemblies
    if (this.state === GAME_STATES.PLAYING && this.nearbyAssembly && !this.nearbyAssembly.latched) {
      const clickedConsole =
        this.input.mouse.justPressed &&
        Math.hypot(this.input.mouse.x - this.nearbyAssembly.x, this.input.mouse.y - (this.nearbyAssembly.y - 28)) < 42;
      if (this.input.wasPressed('KeyE') || clickedConsole) {
        this.openInteraction(this.nearbyAssembly);
      }
    } else if (this.state === GAME_STATES.INTERACTING) {
      if (this.input.wasPressed('KeyE')) {
        if (this.activeAssembly && this.activeAssembly.canLatch()) {
          this.tryLatchActiveAssembly();
        } else {
          this.closeInteraction();
        }
      }
    }

    // Check Defeat Conditions
    if (this.player.y > 745) {
      this._triggerDefeat('FELL INTO THE ABYSS', 'You slipped into the glacier crevasse below.');
      return;
    }

    if (this.shadow.checkPlayerCollision(this.player)) {
      this._triggerDefeat(
        'CONSUMED BY THE SHADOW',
        'Your three-second shadow caught up to your present position.'
      );
      return;
    }

    for (const cor of this.level.cornices) {
      if (cor.checkPlayerCollision(this.player)) {
        this._triggerDefeat(
          'CRUSHED BY SHEARING CORNICE',
          'A fractured snow overhang collapsed directly onto you.'
        );
        return;
      }
    }

    // Check Exit Gate
    if (aabbOverlap(this.player, this.level.exit)) {
      if (this.level.allLatched()) {
        this._triggerLevelWin();
        return;
      } else {
        this.exitLockedHintTimer = 1.2;
      }
    }

    // Update HUD & Thermal Console UI
    this.ui.updateHUD(this.level, this.shadow, this.activeAssembly);
  }

  render() {
    if (this.state === GAME_STATES.TITLE || !this.level) {
      this.renderer.renderTitleBackdrop(this.timeSec, this.particles);
      return;
    }

    this.renderer.renderGame({
      level: this.level,
      player: this.player,
      shadow: this.shadow,
      particles: this.particles,
      activeAssembly: this.activeAssembly,
      nearbyAssembly: this.nearbyAssembly,
      timeSec: this.timeSec,
      exitLockedHintTimer: this.exitLockedHintTimer,
    });
  }
}
