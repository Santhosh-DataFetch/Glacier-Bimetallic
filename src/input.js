/**
 * Tracks keyboard press/hold/release states and projects mouse coordinates
 * into the fixed 1280x720 logical playfield.
 */
export class InputManager {
  constructor(canvas) {
    this.canvas = canvas;
    this.keysDown = new Set();
    this.keysJustPressed = new Set();
    this.keysJustReleased = new Set();

    this.mouse = {
      x: 0,
      y: 0,
      down: false,
      justPressed: false,
    };

    this._bindEvents();
  }

  _bindEvents() {
    window.addEventListener('keydown', (e) => {
      const code = e.code;
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) {
        e.preventDefault();
      }
      if (!this.keysDown.has(code)) {
        this.keysJustPressed.add(code);
      }
      this.keysDown.add(code);
    });

    window.addEventListener('keyup', (e) => {
      const code = e.code;
      this.keysDown.delete(code);
      this.keysJustReleased.add(code);
    });

    window.addEventListener('blur', () => {
      this.keysDown.clear();
      this.keysJustPressed.clear();
      this.mouse.down = false;
      this.mouse.justPressed = false;
    });

    const updatePointer = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      this.mouse.x = ((e.clientX - rect.left) / rect.width) * 1280;
      this.mouse.y = ((e.clientY - rect.top) / rect.height) * 720;
    };

    this.canvas.addEventListener('mousemove', updatePointer);
    this.canvas.addEventListener('mousedown', (e) => {
      updatePointer(e);
      if (e.button === 0) {
        this.mouse.down = true;
        this.mouse.justPressed = true;
      }
    });
    window.addEventListener('mouseup', (e) => {
      if (e.button === 0) {
        this.mouse.down = false;
      }
    });
  }

  isDown(...codes) {
    return codes.some((c) => this.keysDown.has(c));
  }

  wasPressed(...codes) {
    return codes.some((c) => this.keysJustPressed.has(c));
  }

  wasReleased(...codes) {
    return codes.some((c) => this.keysJustReleased.has(c));
  }

  anyMovementKeyPressed() {
    return this.wasPressed('KeyA', 'KeyD', 'ArrowLeft', 'ArrowRight', 'Space', 'KeyW', 'ArrowUp');
  }

  endFrame() {
    this.keysJustPressed.clear();
    this.keysJustReleased.clear();
    this.mouse.justPressed = false;
  }
}
