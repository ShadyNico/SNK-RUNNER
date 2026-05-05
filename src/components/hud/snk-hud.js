import { html, LitElement } from 'lit';
import { engine, GameEvents } from '../../services/game-engine.js';
import { hudStyles } from './snk-hud.styles.js';

export class SnkHud extends LitElement {
  static styles = hudStyles;
  static properties = {
    gas: { state: true },
    lives: { state: true },
    score: { state: true },
    progress: { state: true },
    titanGap: { state: true },
    activeSkills: { state: true }
  };

  constructor() {
    super();
    this.gas = 100;
    this.lives = 3;
    this.score = 0;
    this.progress = 0;
    this.titanGap = 72;
    this.activeSkills = [];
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
      <div class="panel">
        <div class="meter">
          <div class="label">Gas ODM</div>
          <div class="bar"><div class="fill" style="width:${this.gas}%"></div></div>
        </div>
        <div class="life">
          <div class="label">Vida</div>
          <div class="life-row">${[1, 2, 3].map((item) => html`<span class=${item <= this.lives ? 'on' : ''}></span>`)}</div>
        </div>
        <div class="mission">
          <div class="label">Meta</div>
          <div class="bar"><div class="goal" style="width:${this.progress}%"></div></div>
        </div>
        <div class="score">${this.score}</div>
      </div>
      ${this.activeSkills.length ? html`<div class="skills">Habilidades: ${this.activeSkills.length}</div>` : ''}
      <div class="danger ${this.titanGap < 24 ? 'on' : ''}">Titan cerca</div>
    `;
  }

  #onTick = ({ detail }) => {
    this.gas = Math.max(0, Math.round(detail.gas));
    this.lives = detail.lives;
    this.score = detail.score;
    this.progress = Math.round(detail.progress);
    this.titanGap = detail.titanGap;
    this.activeSkills = detail.activeSkills || [];
  };
}

if (!customElements.get('snk-hud')) {
  customElements.define('snk-hud', SnkHud);
}
