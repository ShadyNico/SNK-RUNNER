import { html, LitElement } from 'lit';
import { engine, GameEvents } from '../../services/game-engine.js';
import { hudStyles } from './snk-hud.styles.js';

export class SnkHud extends LitElement {
  static styles = hudStyles;
  static properties = {
    gas: { state: true },
    gasMax: { state: true },
    lives: { state: true },
    maxLives: { state: true },
    score: { state: true },
    coinsCollected: { state: true },
    progress: { state: true },
    targetScore: { state: true },
    titanGap: { state: true },
    activeSkills: { state: true }
  };

  constructor() {
    super();
    this.gas = 100;
    this.gasMax = 100;
    this.lives = 3;
    this.maxLives = 3;
    this.score = 0;
    this.coinsCollected = 0;
    this.progress = 0;
    this.targetScore = 0;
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
    const gasPercent = this.#meterPercent(this.gas, this.gasMax);
    const progressPercent = this.#meterPercent(this.progress, 100);

    return html`
      <div class="panel">
        <div class="meter hud-card hud-card--gas">
          <div class="label">Gas ODM</div>
          <div class="bar"><div class="fill" style="width:${gasPercent}%"></div></div>
        </div>
        <div class="life hud-card hud-card--life">
          <div class="label">Vida</div>
          <div class="life-row">${Array.from({ length: this.maxLives }, (_, index) => index + 1)
            .map((item) => html`<span class=${item <= this.lives ? 'on' : ''}></span>`)}</div>
        </div>
        <div class="mission hud-card hud-card--mission">
          <div class="mission-head">
            <div class="label label--pixel" aria-label="Meta">
              ${['M', 'E', 'T', 'A'].map((letter) => html`<span>${letter}</span>`)}
            </div>
            <div class="mission-percent">${this.progress}%</div>
          </div>
          <div class="bar"><div class="goal" style="width:${progressPercent}%"></div></div>
          <div class="mission-value">${this.score}/${this.targetScore}</div>
        </div>
        <div class="coins hud-card hud-card--coins">
          <div class="label">Coins</div>
          <div class="coin-count"><span class="coin-icon"></span>${this.coinsCollected}</div>
        </div>
        <div class="score">${this.score}</div>
      </div>
      ${this.activeSkills.length ? html`<div class="skills">Habilidades: ${this.activeSkills.length}</div>` : ''}
      <div class="danger ${this.titanGap < 24 ? 'on' : ''}">Titan cerca</div>
    `;
  }

  #onTick = ({ detail }) => {
    this.gas = Math.max(0, Math.round(detail.gas));
    this.gasMax = Math.max(1, Math.round(detail.gasMax || 100));
    this.lives = detail.lives;
    this.maxLives = detail.livesMax || this.lives || 3;
    this.score = detail.score;
    this.coinsCollected = detail.coinsCollected || detail.monedasRecolectadas || 0;
    this.progress = Math.round(detail.progress);
    this.targetScore = detail.targetScore || 0;
    this.titanGap = detail.titanGap;
    this.activeSkills = detail.activeSkills || [];
  };

  #meterPercent(value, max) {
    const safeValue = Number(value) || 0;
    const safeMax = Math.max(1, Number(max) || 1);
    return Math.min(100, Math.max(0, (safeValue / safeMax) * 100));
  }
}

if (!customElements.get('snk-hud')) {
  customElements.define('snk-hud', SnkHud);
}
