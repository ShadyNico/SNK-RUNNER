import { html, LitElement } from 'lit';
import { createRankingService } from '../../services/ranking-service.js';
import { rankingStyles } from './snk-ranking.styles.js';

const rankingService = createRankingService();

export class SnkRanking extends LitElement {
  static styles = rankingStyles;
  static properties = {
    finalScore: { type: Number, attribute: 'final-score' },
    scores: { state: true },
    isSaved: { state: true }
  };

  constructor() {
    super();
    this.finalScore = 0;
    this.scores = [];
    this.isSaved = false;
  }

  connectedCallback() {
    super.connectedCallback();
    this.#loadScores();
  }

  updated(changed) {
    if (changed.has('finalScore')) this.isSaved = false;
  }

  render() {
    return html`
      ${this.finalScore > 0 && !this.isSaved ? html`
        <form @submit=${this.#saveScore}>
          <input name="playerName" maxlength="14" autocomplete="off" placeholder="Nombre" />
          <button type="submit">Guardar</button>
        </form>
      ` : ''}
      ${this.scores.length ? html`
        <table>
          <thead><tr><th>#</th><th>Cadete</th><th>Puntos</th></tr></thead>
          <tbody>
            ${this.scores.map((item, index) => html`
              <tr><td>${index + 1}</td><td>${item.playerName}</td><td>${item.score}</td></tr>
            `)}
          </tbody>
        </table>
      ` : html`<p class="empty">Sin registros</p>`}
    `;
  }

  async #saveScore(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    await rankingService.saveScore({
      playerName: data.get('playerName'),
      score: this.finalScore
    });
    this.isSaved = true;
    event.currentTarget.reset();
    await this.#loadScores();
  }

  async #loadScores() {
    this.scores = await rankingService.getTopScores(10);
  }
}

if (!customElements.get('snk-ranking')) {
  customElements.define('snk-ranking', SnkRanking);
}
