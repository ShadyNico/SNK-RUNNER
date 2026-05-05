import { html, LitElement } from 'lit';
import { engine, GameEvents } from '../../services/game-engine.js';
import { stageStyles } from './snk-stage.styles.js';

const PARALLAX_LAYERS = [
  { id: 'sky', factor: 0.015 },
  { id: 'wall', factor: 0.05 },
  { id: 'fog', factor: 0.18 },
  { id: 'ground', factor: 0.52 }
];

// Validacion 1.3.4: escenario basado en DOM local; expone un slot para
// componer otros Web Components sin perder encapsulamiento.
export class SnkStage extends LitElement {
  static styles = stageStyles;
  static properties = {
    layerOffsets: { state: true }
  };

  constructor() {
    super();
    this.layerOffsets = Object.fromEntries(PARALLAX_LAYERS.map((layer) => [layer.id, 0]));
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
    return html`
      <div class="viewport">
        ${PARALLAX_LAYERS.map((layer) => html`
          <div class="layer ${layer.id}" style=${this.#layerStyle(layer.id)}></div>
        `)}
        <div class="content"><slot></slot></div>
        <div class="vignette"></div>
      </div>
    `;
  }

  #onTick = ({ detail }) => {
    const next = {};
    for (const layer of PARALLAX_LAYERS) {
      const prev = this.layerOffsets[layer.id] ?? 0;
      next[layer.id] = (prev + detail.speed * layer.factor) % 50;
    }
    this.layerOffsets = next;
  };

  #layerStyle(id) {
    return `transform: translateX(-${this.layerOffsets[id]}%);`;
  }
}

if (!customElements.get('snk-stage')) {
  // Validacion 1.2.1: registro del Custom Element <snk-stage>.
  customElements.define('snk-stage', SnkStage);
}
