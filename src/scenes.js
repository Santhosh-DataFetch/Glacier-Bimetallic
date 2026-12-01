/** Explicit finite state identifiers for the Glacier Bimetallic game loop. */
export const GAME_STATES = {
  BOOT: 'BOOT',
  TITLE: 'TITLE',
  LEVEL_INTRO: 'LEVEL_INTRO',
  PLAYING: 'PLAYING',
  INTERACTING: 'INTERACTING',
  PAUSED: 'PAUSED',
  PLAYER_DEAD: 'PLAYER_DEAD',
  LEVEL_COMPLETE: 'LEVEL_COMPLETE',
  GAME_COMPLETE: 'GAME_COMPLETE',
};

const FADE_OUT_MS = 240;
const HOLD_MS = 40;
const FADE_IN_MS = 280;

/** Coordinates smooth screen-veil fade transitions between game scenes. */
export class SceneTransition {
  constructor(veilEl) {
    this.veilEl = veilEl;
    this.busy = false;
  }

  async run(midpointCallback) {
    if (this.busy) {
      midpointCallback();
      return;
    }
    this.busy = true;
    this.veilEl.classList.remove('hidden');
    // Force reflow for smooth fade
    void this.veilEl.offsetWidth;
    this.veilEl.classList.add('active');

    await new Promise((r) => setTimeout(r, FADE_OUT_MS));
    midpointCallback();
    await new Promise((r) => setTimeout(r, HOLD_MS));

    this.veilEl.classList.remove('active');
    await new Promise((r) => setTimeout(r, FADE_IN_MS));
    this.veilEl.classList.add('hidden');
    this.busy = false;
  }
}
