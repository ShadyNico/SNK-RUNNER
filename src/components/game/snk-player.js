import { html, LitElement } from 'lit';
import { engine, GameEvents } from '../../services/game-engine.js';
import { playerStyles } from './snk-player.styles.js';

export class SnkPlayer extends LitElement {
  static styles = playerStyles;
  static properties = {
    x: { state: true },
    y: { state: true },
    vx: { state: true },
    isGrounded: { state: true },
    isDashing: { state: true },
    dashOffset: { state: true },
    frame: { state: true }
  };

  constructor() {
    super();
    this.x = 18;
    this.y = 0;
    this.vx = 0;
    this.isGrounded = true;
    this.isDashing = false;
    this.dashOffset = 0;
    this.frame = 0;
  }

  connectedCallback() {
    super.connectedCallback();
    engine.addEventListener(GameEvents.TICK, this.#onTick);
  }

  disconnectedCallback() {
    engine.removeEventListener(GameEvents.TICK, this.#onTick);
    super.disconnectedCallback();
  }

  render() {
    const mode = this.isDashing ? 'dash' : this.isGrounded ? 'run' : 'jump';
    return html`
      <div class="rig" style="transform: translateX(${this.dashOffset}vw) translateY(-${this.y * 0.62}vh);">
        <img class="sprite ${mode}" src=${this.#spriteSrc(mode)} alt="" />
        <div class="gas"></div>
      </div>
    `;
  }

  #onTick = ({ detail }) => {
    this.x = detail.player.x;
    this.y = detail.player.y;
    this.vx = detail.player.vx || 0;
    this.isGrounded = detail.player.isGrounded;
    this.isDashing = detail.player.dashFrames > 0;
    this.dashOffset = detail.player.dashOffset || 0;
    this.frame = Math.floor(performance.now() / (this.isDashing ? 70 : 95));
  };

  #spriteSrc(mode) {
    const frames = { run: 8, jump: 5, dash: 5 };
    const frame = this.frame % frames[mode];
    return `/assets/sprites/frames/eren-${mode}/frame-${frame}.png`;
  }
}

if (!customElements.get('snk-player')) {
  customElements.define('snk-player', SnkPlayer);
}
