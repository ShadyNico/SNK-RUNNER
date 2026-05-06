import { html, LitElement } from 'lit';
import { engine, GameEvents } from '../../services/game-engine.js';
import { obstacleStyles } from './snk-obstacles.styles.js';

export class SnkObstacles extends LitElement {
  static styles = obstacleStyles;
  static properties = {
    obstacles: { state: true }
  };

  constructor() {
    super();
    this.obstacles = [];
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
      ${this.obstacles.map((item) => html`
        <div class=${this.#itemClass(item)} style=${this.#itemStyle(item)}></div>
      `)}
    `;
  }

  #onTick = ({ detail }) => {
    this.obstacles = detail.obstacles;
  };

  #itemStyle(item) {
    return `left:${item.x}%; --world-y:${item.y || 0}; --world-width:${item.width || 8};`;
  }

  #itemClass(item) {
    return `world-item ${item.type || 'barrel'} ${item.broken ? 'broken' : ''}`;
  }
}

if (!customElements.get('snk-obstacles')) {
  customElements.define('snk-obstacles', SnkObstacles);
}
