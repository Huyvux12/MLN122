const ARROWS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'];

export class Input {
  constructor() {
    this.keys = new Set();
    this.enabled = false;
    window.addEventListener('keydown', (e) => {
      this.keys.add(e.code);
      if (ARROWS.includes(e.code)) e.preventDefault();
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
    window.addEventListener('blur', () => this.keys.clear());
  }

  #has(...codes) {
    return codes.some((c) => this.keys.has(c));
  }

  get x() {
    return (this.#has('KeyD', 'ArrowRight') ? 1 : 0) - (this.#has('KeyA', 'ArrowLeft') ? 1 : 0);
  }

  get z() {
    return (this.#has('KeyW', 'ArrowUp') ? 1 : 0) - (this.#has('KeyS', 'ArrowDown') ? 1 : 0);
  }

  get run() {
    return this.#has('ShiftLeft', 'ShiftRight');
  }

  get jump() {
    return this.keys.has('Space');
  }
}
