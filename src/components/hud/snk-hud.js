import { html, LitElement } from 'lit';
import { engine, GameEvents } from '../../services/game-engine.js';
import { hudStyles } from './snk-hud.styles.js';

// Validacion 1.3.2 y 1.3.6: HUD autonomo con data binding para gas,
// vida y meta; su apariencia se personaliza en snk-hud.styles.js.
export class SnkHud extends LitElement {
  static styles = hudStyles;
  static properties = {
    gas: { state: true },
    lives: { state: true },
    maxLives: { state: true },
    score: { state: true },
    progress: { state: true },
    targetScore: { state: true },
    titanGap: { state: true },
    activeSkills: { state: true }
  };

  constructor() {
    super();
    this.gas = 100;
    this.lives = 3;
    this.maxLives = 3;
    this.score = 0;
    this.progress = 0;
    this.targetScore = 0;
    this.titanGap = 72;
    this.activeSkills = [];
  }

  connectedCallback() {
    super.connectedCallback();
    // Validacion 1.3.3: listener del motor para actualizar el DOM reactivo.
    engine.addEventListener(GameEvents.TICK, this.#onTick);
  }

  disconnectedCallback() {
    engine.removeEventListener(GameEvents.TICK, this.#onTick);
    super.disconnectedCallback();
  }

  render() {
    return html`
      <div class="panel">
        <div class="meter hud-card hud-card--gas">
          <div class="label">Gas ODM</div>
          <div class="bar"><div class="fill" style="width:${this.gas}%"></div></div>
        </div>
        <div class="life hud-card hud-card--life">
          <div class="label">Vida</div>
          <div class="life-row">${Array.from({ length: this.maxLives }, (_, index) => index + 1)
            .map((item) => html`<span class=${item <= this.lives ? 'on' : ''}></span>`)}</div>
        </div>
        <div class="mission hud-card hud-card--mission">
          <div class="mission-head">
            <!-- Validacion 1.2.4: template dinamico para letras pixeladas de META. -->
            <div class="label label--pixel" aria-label="Meta">
              ${['M', 'E', 'T', 'A'].map((letter) => html`<span>${letter}</span>`)}
            </div>
            <div class="mission-percent">${this.progress}%</div>
          </div>
          <div class="bar"><div class="goal" style="width:${this.progress}%"></div></div>
          <div class="mission-value">${this.score}/${this.targetScore}</div>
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
    this.maxLives = detail.livesMax || this.lives || 3;
    this.score = detail.score;
    this.progress = Math.round(detail.progress);
    this.targetScore = detail.targetScore || 0;
    this.titanGap = detail.titanGap;
    this.activeSkills = detail.activeSkills || [];
  };
}

if (!customElements.get('snk-hud')) {
  // Validacion 1.2.1: registro del Custom Element <snk-hud>.
  customElements.define('snk-hud', SnkHud);
}
