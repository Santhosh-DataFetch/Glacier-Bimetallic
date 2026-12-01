import { GAME_STATES } from './scenes.js';

/** Formats elapsed seconds as MM:SS.d telemetry string. */
export function formatTime(sec) {
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  const whole = Math.floor(rem);
  const tenths = Math.floor((rem - whole) * 10);
  return `${String(mins).padStart(2, '0')}:${String(whole).padStart(2, '0')}.${tenths}`;
}

/** Manages DOM HUD telemetry, thermal console controls, and menu screens. */
export class UIController {
  constructor(game) {
    this.game = game;

    this.els = {
      hud: document.getElementById('hud'),
      hudLevelCode: document.getElementById('hud-level-code'),
      hudLevelName: document.getElementById('hud-level-name'),
      hudObjective: document.getElementById('hud-objective'),
      hudTimer: document.getElementById('hud-timer'),
      hudShadowMeter: document.getElementById('hud-shadow-meter'),
      hudShadowFill: document.getElementById('hud-shadow-fill'),
      hudShadowStatus: document.getElementById('hud-shadow-status'),

      thermalPanel: document.getElementById('thermal-panel'),
      tpUnitId: document.getElementById('tp-unit-id'),
      tpTargetTemp: document.getElementById('tp-target-temp'),
      tpTempTol: document.getElementById('tp-temp-tol'),
      tpCurrTemp: document.getElementById('tp-curr-temp'),
      tpTempBand: document.getElementById('tp-temp-band'),
      tpTempNeedle: document.getElementById('tp-temp-needle'),

      tpTargetAngle: document.getElementById('tp-target-angle'),
      tpAngleTol: document.getElementById('tp-angle-tol'),
      tpCurrAngle: document.getElementById('tp-curr-angle'),
      tpAngleBand: document.getElementById('tp-angle-band'),
      tpAngleNeedle: document.getElementById('tp-angle-needle'),

      tpAlignBadge: document.getElementById('tp-align-badge'),
      tpStabTime: document.getElementById('tp-stab-time'),
      tpStabFill: document.getElementById('tp-stab-fill'),
      tpHeatBtn: document.getElementById('tp-heat-btn'),
      tpCoolBtn: document.getElementById('tp-cool-btn'),
      tpLatchBtn: document.getElementById('tp-latch-btn'),
      tpLatchText: document.getElementById('tp-latch-text'),
      tpCloseBtn: document.getElementById('tp-close-btn'),

      introOverlay: document.getElementById('level-intro-overlay'),
      introKicker: document.getElementById('intro-kicker'),
      introTitle: document.getElementById('intro-title'),
      introDesc: document.getElementById('intro-desc'),

      titleOverlay: document.getElementById('title-overlay'),
      titleMainMenu: document.getElementById('title-main-menu'),
      subLevels: document.getElementById('submenu-levels'),
      subControls: document.getElementById('submenu-controls'),
      subAudio: document.getElementById('submenu-audio'),
      subCredits: document.getElementById('submenu-credits'),

      levelCards: Array.from(document.querySelectorAll('.level-card')),
      levelStatuses: [1, 2, 3, 4, 5].map((n) => document.getElementById(`lc-status-${n}`)),

      pauseOverlay: document.getElementById('pause-overlay'),
      defeatOverlay: document.getElementById('defeat-overlay'),
      defeatTitle: document.getElementById('defeat-title'),
      defeatReason: document.getElementById('defeat-reason'),

      levelCompleteOverlay: document.getElementById('level-complete-overlay'),
      btnNextLevel: document.getElementById('btn-next-level'),
      lcTime: document.getElementById('lc-time'),
      lcLatches: document.getElementById('lc-latches'),
      lcRetries: document.getElementById('lc-retries'),

      victoryOverlay: document.getElementById('victory-overlay'),
      vicTime: document.getElementById('vic-time'),
      vicCircuits: document.getElementById('vic-circuits'),
      vicRetries: document.getElementById('vic-retries'),
    };

    this.mouseHeatHeld = false;
    this.mouseCoolHeld = false;

    this._bindEvents();
  }

  _bindEvents() {
    const unlockAudio = () => this.game.audio.unlock();

    // Title Menu
    document.getElementById('btn-start-game').addEventListener('click', () => {
      unlockAudio();
      this.game.startLevel(0);
    });
    document.getElementById('btn-level-select').addEventListener('click', () => {
      unlockAudio();
      this.refreshProgression();
      this._showTitleSubmenu('levels');
    });
    document.getElementById('btn-controls').addEventListener('click', () => {
      unlockAudio();
      this._showTitleSubmenu('controls');
    });
    document.getElementById('btn-audio').addEventListener('click', () => {
      unlockAudio();
      this._showTitleSubmenu('audio');
    });
    document.getElementById('btn-credits').addEventListener('click', () => {
      unlockAudio();
      this._showTitleSubmenu('credits');
    });

    document.querySelectorAll('.back-btn').forEach((btn) => {
      btn.addEventListener('click', () => this._showTitleSubmenu('main'));
    });

    this.els.levelCards.forEach((card) => {
      card.addEventListener('click', () => {
        if (card.disabled) return;
        const idx = Number(card.dataset.level);
        unlockAudio();
        this.game.startLevel(idx);
      });
    });

    // HUD buttons
    document.getElementById('btn-hud-pause').addEventListener('click', () => this.game.togglePause());
    document.getElementById('btn-hud-restart').addEventListener('click', () => this.game.restartCurrentLevel());

    // Intro click-to-dismiss
    this.els.introOverlay.addEventListener('click', () => {
      unlockAudio();
      if (this.game.state === GAME_STATES.LEVEL_INTRO) {
        this.game.beginActivePlay();
      }
    });

    // Pause menu
    document.getElementById('btn-resume').addEventListener('click', () => this.game.togglePause());
    document.getElementById('btn-pause-restart').addEventListener('click', () => this.game.restartCurrentLevel());
    document.getElementById('btn-pause-menu').addEventListener('click', () => this.game.returnToTitle());

    // Defeat menu
    document.getElementById('btn-retry').addEventListener('click', () => this.game.restartCurrentLevel());
    document.getElementById('btn-defeat-menu').addEventListener('click', () => this.game.returnToTitle());

    // Level complete
    this.els.btnNextLevel.addEventListener('click', () => {
      this.game.startLevel(this.game.currentLevelIndex + 1);
    });
    document.getElementById('btn-lc-replay').addEventListener('click', () => this.game.restartCurrentLevel());

    // Victory
    document.getElementById('btn-vic-replay').addEventListener('click', () => this.game.startLevel(0));
    document.getElementById('btn-vic-menu').addEventListener('click', () => this.game.returnToTitle());

    // Thermal Panel controls (mouse hold + click)
    const setHeat = (active) => {
      this.mouseHeatHeld = active;
      this.els.tpHeatBtn.classList.toggle('active', active);
    };
    const setCool = (active) => {
      this.mouseCoolHeld = active;
      this.els.tpCoolBtn.classList.toggle('active', active);
    };

    this.els.tpHeatBtn.addEventListener('mousedown', () => setHeat(true));
    this.els.tpCoolBtn.addEventListener('mousedown', () => setCool(true));
    window.addEventListener('mouseup', () => {
      setHeat(false);
      setCool(false);
    });
    this.els.tpHeatBtn.addEventListener('mouseleave', () => setHeat(false));
    this.els.tpCoolBtn.addEventListener('mouseleave', () => setCool(false));

    this.els.tpLatchBtn.addEventListener('click', () => {
      this.game.tryLatchActiveAssembly();
    });
    this.els.tpCloseBtn.addEventListener('click', () => {
      this.game.closeInteraction();
    });

    // Audio Sliders (synced between Title Audio menu & Pause menu)
    const bindSliderPair = (idA, idB, valA, valB, channel) => {
      const sA = document.getElementById(idA);
      const sB = document.getElementById(idB);
      const tA = document.getElementById(valA);
      const tB = document.getElementById(valB);
      const onInput = (src) => {
        const v = Number(src.value);
        sA.value = v;
        sB.value = v;
        tA.textContent = `${v}%`;
        tB.textContent = `${v}%`;
        this.game.audio.setVolume(channel, v / 100);
      };
      sA.addEventListener('input', () => onInput(sA));
      sB.addEventListener('input', () => onInput(sB));
    };

    bindSliderPair('slider-master', 'slider-pause-master', 'val-master', 'val-pause-master', 'master');
    bindSliderPair('slider-music', 'slider-pause-music', 'val-music', 'val-pause-music', 'music');
    bindSliderPair('slider-sfx', 'slider-pause-sfx', 'val-sfx', 'val-pause-sfx', 'sfx');
  }

  _showTitleSubmenu(which) {
    this.els.titleMainMenu.classList.toggle('hidden', which !== 'main');
    this.els.subLevels.classList.toggle('hidden', which !== 'levels');
    this.els.subControls.classList.toggle('hidden', which !== 'controls');
    this.els.subAudio.classList.toggle('hidden', which !== 'audio');
    this.els.subCredits.classList.toggle('hidden', which !== 'credits');
  }

  refreshProgression() {
    const unlocked = this.game.unlockedLevelIndex;
    this.els.levelCards.forEach((card, i) => {
      const statusEl = this.els.levelStatuses[i];
      const cleared = this.game.completedLevels.has(i);
      if (i <= unlocked) {
        card.disabled = false;
        if (statusEl) statusEl.textContent = cleared ? 'CLEARED' : 'AVAILABLE';
      } else {
        card.disabled = true;
        if (statusEl) statusEl.textContent = `LOCKED — CLEAR SECTOR 0${i}`;
      }
    });
  }

  syncState(state) {
    const showHud = [
      GAME_STATES.LEVEL_INTRO,
      GAME_STATES.PLAYING,
      GAME_STATES.INTERACTING,
      GAME_STATES.PAUSED,
    ].includes(state);

    this.els.hud.classList.toggle('hidden', !showHud);
    this.els.titleOverlay.classList.toggle('hidden', state !== GAME_STATES.TITLE);
    this.els.introOverlay.classList.toggle('hidden', state !== GAME_STATES.LEVEL_INTRO);
    this.els.thermalPanel.classList.toggle('hidden', state !== GAME_STATES.INTERACTING);
    this.els.pauseOverlay.classList.toggle('hidden', state !== GAME_STATES.PAUSED);
    this.els.defeatOverlay.classList.toggle('hidden', state !== GAME_STATES.PLAYER_DEAD);
    this.els.levelCompleteOverlay.classList.toggle('hidden', state !== GAME_STATES.LEVEL_COMPLETE);
    this.els.victoryOverlay.classList.toggle('hidden', state !== GAME_STATES.GAME_COMPLETE);

    if (state === GAME_STATES.TITLE) {
      this._showTitleSubmenu('main');
      this.refreshProgression();
    }
    if (state === GAME_STATES.INTERACTING && this.game.activeAssembly) {
      this._updateThermalPanel(this.game.activeAssembly);
    }
    if (state !== GAME_STATES.INTERACTING) {
      this.mouseHeatHeld = false;
      this.mouseCoolHeld = false;
      this.els.tpHeatBtn.classList.remove('active');
      this.els.tpCoolBtn.classList.remove('active');
    }
  }

  configureIntro(level) {
    this.els.introKicker.textContent = level.code;
    this.els.introTitle.textContent = level.name;
    this.els.introDesc.textContent = level.introDesc;
    this.els.hudLevelCode.textContent = level.code;
    this.els.hudLevelName.textContent = level.name;
  }

  updateHUD(level, shadow, activeAssembly) {
    this.els.hudTimer.textContent = formatTime(level.elapsed);

    // Objective string
    const latchedCount = level.assemblies.filter((a) => a.latched).length;
    const totalCount = level.assemblies.length;
    if (latchedCount < totalCount) {
      this.els.hudObjective.textContent = `Align & latch thermal assemblies (${latchedCount}/${totalCount}) to unlock the airlock.`;
    } else {
      this.els.hudObjective.textContent = 'All circuits energized — reach the open airlock gate!';
    }

    // Shadow 3-second meter
    this.els.hudShadowMeter.classList.toggle('danger', shadow.proximity01 > 0.45);
    if (!shadow.recordingStarted) {
      this.els.hudShadowFill.style.width = '0%';
      this.els.hudShadowStatus.textContent = 'DORMANT';
    } else if (!shadow.materialized) {
      this.els.hudShadowFill.style.width = `${Math.round(shadow.chargeProgress * 100)}%`;
      const rem = Math.max(0, 3.0 - shadow.clock).toFixed(1);
      this.els.hudShadowStatus.textContent = `T-${rem}s`;
    } else {
      const pct = Math.max(12, Math.round(shadow.proximity01 * 100));
      this.els.hudShadowFill.style.width = `${pct}%`;
      this.els.hudShadowStatus.textContent = shadow.proximity01 > 0.55 ? 'CRITICAL' : 'ACTIVE 3.0s';
    }

    // Thermal Panel live telemetry
    if (activeAssembly) {
      this._updateThermalPanel(activeAssembly);
    }
  }

  _updateThermalPanel(asm) {
    this.els.thermalPanel.classList.toggle('left-dock', asm.x > 640);
    this.els.tpUnitId.textContent = `ASSEMBLY UNIT // ${asm.unitCode}`;
    this.els.tpTargetTemp.textContent = `${asm.targetTemp.toFixed(1)}°C`;
    this.els.tpTempTol.textContent = `±${asm.tempTolerance.toFixed(1)}°`;
    this.els.tpCurrTemp.textContent = `${asm.temperature.toFixed(1)}°C`;

    const tMinPct = Math.max(0, asm.targetTemp - asm.tempTolerance);
    const tWidthPct = Math.min(100 - tMinPct, asm.tempTolerance * 2);
    this.els.tpTempBand.style.left = `${tMinPct}%`;
    this.els.tpTempBand.style.width = `${tWidthPct}%`;
    this.els.tpTempNeedle.style.left = `${asm.temperature}%`;

    const angleSpan = asm.maximumAngle - asm.minimumAngle;
    const toAnglePct = (val) => ((val - asm.minimumAngle) / angleSpan) * 100;
    const signStr = (v) => (v >= 0 ? `+${v.toFixed(1)}°` : `${v.toFixed(1)}°`);

    this.els.tpTargetAngle.textContent = signStr(asm.targetAngle);
    this.els.tpAngleTol.textContent = `±${asm.angleTolerance.toFixed(1)}°`;
    this.els.tpCurrAngle.textContent = signStr(asm.angle);

    const aMinPct = Math.max(0, toAnglePct(asm.targetAngle - asm.angleTolerance));
    const aMaxPct = Math.min(100, toAnglePct(asm.targetAngle + asm.angleTolerance));
    this.els.tpAngleBand.style.left = `${aMinPct}%`;
    this.els.tpAngleBand.style.width = `${Math.max(2, aMaxPct - aMinPct)}%`;
    this.els.tpAngleNeedle.style.left = `${toAnglePct(asm.angle)}%`;

    const fb = asm.getFeedbackState();
    this.els.tpAlignBadge.textContent = fb.label;
    this.els.tpAlignBadge.className = `tp-align-badge ${fb.code}`;

    const remStab = Math.max(0, asm.stabilizationDuration - asm.stabilizationTimer);
    this.els.tpStabTime.textContent = asm.latched ? 'LOCKED' : `${remStab.toFixed(2)}s`;
    const stabPct = asm.latched ? 100 : (asm.stabilizationTimer / asm.stabilizationDuration) * 100;
    this.els.tpStabFill.style.width = `${Math.min(100, stabPct)}%`;

    const canLatch = asm.canLatch();
    this.els.tpLatchBtn.disabled = !canLatch;
    this.els.tpLatchText.textContent = asm.latched
      ? 'LATCH ENGAGED'
      : canLatch
        ? 'ENGAGE LATCH'
        : 'ALIGN & STABILIZE';
  }

  showDefeat(title, reason) {
    this.els.defeatTitle.textContent = title;
    this.els.defeatReason.textContent = reason;
  }

  showLevelComplete(timeSec, latches, totalLatches, retries, nextSector = 2) {
    this.els.lcTime.textContent = formatTime(timeSec);
    this.els.lcLatches.textContent = `${latches} / ${totalLatches}`;
    this.els.lcRetries.textContent = String(retries);
    this.els.btnNextLevel.textContent = `PROCEED TO SECTOR ${String(nextSector).padStart(2, '0')}`;
  }

  showGameComplete(totalTimeSec, totalCircuits, totalRetries) {
    this.els.vicTime.textContent = formatTime(totalTimeSec);
    this.els.vicCircuits.textContent = `${totalCircuits} / ${totalCircuits}`;
    this.els.vicRetries.textContent = String(totalRetries);
  }
}
