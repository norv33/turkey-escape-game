// Keyboard and mouse input: held keys, edge-triggered presses, and clicks.
// The game reads this once per frame; pressed keys are consumed by the loop.

export class Input {
  constructor(canvas) {
    this.held = new Set();
    this.pressed = new Set();
    this.mouseX = 0;
    this.mouseY = 0;
    this.clicked = false;
    this.anyKey = false;

    window.addEventListener('keydown', (event) => {
      if (event.repeat) return;
      const key = event.key.toLowerCase();
      this.held.add(key);
      this.pressed.add(key);
      this.anyKey = true;
      if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
        event.preventDefault();
      }
    });
    window.addEventListener('keyup', (event) => {
      this.held.delete(event.key.toLowerCase());
    });
    window.addEventListener('blur', () => {
      this.held.clear();
    });
    canvas.addEventListener('pointerdown', (event) => {
      const rect = canvas.getBoundingClientRect();
      this.mouseX = (event.clientX - rect.left) * (canvas.width / rect.width);
      this.mouseY = (event.clientY - rect.top) * (canvas.height / rect.height);
      this.clicked = true;
      this.anyKey = true;
    });
  }

  // Call once per frame, after the game has read the presses.
  endFrame() {
    this.pressed.clear();
    this.clicked = false;
    this.anyKey = false;
  }

  isDown(...keys) {
    return keys.some((key) => this.held.has(key));
  }

  wasPressed(...keys) {
    return keys.some((key) => this.pressed.has(key));
  }

  get moveLeft() {
    return this.isDown('arrowleft', 'a');
  }

  get moveRight() {
    return this.isDown('arrowright', 'd');
  }

  get moveDown() {
    return this.isDown('arrowdown', 's');
  }

  get jumpPressed() {
    return this.wasPressed('arrowup', 'w', ' ');
  }

  get dashPressed() {
    return this.wasPressed('shift') || this.clicked;
  }

  get confirmPressed() {
    return this.wasPressed('enter', ' ') || this.clicked;
  }

  get restartPressed() {
    return this.wasPressed('enter', 'r', ' ');
  }
}
