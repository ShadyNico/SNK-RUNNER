import { html, LitElement } from 'lit';
import { engine, GameEvents } from '../../services/game-engine.js';
import { titanStyles } from './snk-titan.styles.js';

export class SnkTitan extends LitElement {
  static styles = titanStyles;
  static properties = {
    titanGap: { state: true },
    frame: { state: true }
  };

  constructor() {
    super();
    this.titanGap = 72;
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
    const left = -28 + (72 - this.titanGap) * 0.52;
    const danger = this.titanGap < 26 ? 'danger' : '';
    return html`
      <div class="rig" style="transform: translateX(${left}vw);">
        <img class="sprite ${danger}" src=${this.#spriteSrc()} alt="" />
      </div>
    `;
  }

  #onTick = ({ detail }) => {
    this.titanGap = detail.titanGap;
    this.frame = Math.floor(performance.now() / 130) % 5;
  };

  #spriteSrc() {
    return `/assets/sprites/frames/titan-run/frame-${this.frame}.png`;
  }
}

if (!customElements.get('snk-titan')) {
  customElements.define('snk-titan', SnkTitan);
}
