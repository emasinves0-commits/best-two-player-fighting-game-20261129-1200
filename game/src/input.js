// Rooftop Rumble — keyboard input for two players on one keyboard.
// One clear job: turn raw key events into per-player held/pressed queries.
// P1 (Vera): A/D move, W jump, S block, F light, G heavy, H special.
// P2 (Bram): arrows move/jump/block, comma light, period heavy, slash special.

const PLAYER_KEYS = {
  vera: {
    left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS',
    light: 'KeyF', heavy: 'KeyG', special: 'KeyH',
  },
  bram: {
    left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown',
    light: 'Comma', heavy: 'Period', special: 'Slash',
  },
};

// Keys whose browser default (scrolling, quick-find) must never fire mid-match.
const SWALLOW = new Set([
  'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'Slash',
]);

export class Input {
  constructor() {
    this.held = new Set();
    this.pressed = new Set();
    this.anyKey = false;
    this.onKeyDown = (event) => {
      if (SWALLOW.has(event.code)) event.preventDefault();
      if (!event.repeat) this.pressed.add(event.code);
      this.held.add(event.code);
      this.anyKey = true;
    };
    this.onKeyUp = (event) => {
      this.held.delete(event.code);
    };
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
  }

  /** Call once per frame, after the game has read this frame's presses. */
  endFrame() {
    this.pressed.clear();
    this.anyKey = false;
  }

  heldAction(playerId, action) {
    return this.held.has(PLAYER_KEYS[playerId][action]);
  }

  pressedAction(playerId, action) {
    return this.pressed.has(PLAYER_KEYS[playerId][action]);
  }

  pressedCode(code) {
    return this.pressed.has(code);
  }

  heldCode(code) {
    return this.held.has(code);
  }
}
