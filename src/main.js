import { Game } from './game.js';

/** Bootstraps Glacier Bimetallic once the DOM is ready. */
window.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('game-canvas');
  const game = new Game(canvas);
  window.__GLACIER_GAME__ = game;
  game.boot();
});
