import { html, LitElement } from 'lit';
import { rankingService } from '../../services/ranking-service.js';
import { rankingStyles } from './snk-ranking.styles.js';

export class SnkRanking extends LitElement {
  static styles = rankingStyles;
  static properties = {
    scores: { state: true },
    error: { state: true }
  };

  constructor() {
    super();
    this.scores = [];
    this.error = '';
  }

  connectedCallback() {
    super.connectedCallback();
    this.#loadScores();
  }

  render() {
    return html`
      ${this.error ? html`<p class="empty">${this.error}</p>` : ''}
      ${this.scores.length ? html`
        <table>
          <thead><tr><th>#</th><th>Usuario</th><th>Mejor puntaje</th><th>Coins</th><th>Partidas</th></tr></thead>
          <tbody>
            ${this.scores.map((item, index) => html`
              <tr>
                <td>${index + 1}</td>
                <td>${item.playerName}</td>
                <td>${item.bestScore}</td>
                <td>${item.totalCoins}</td>
                <td>${item.runs}</td>
              </tr>
            `)}
          </tbody>
        </table>
      ` : html`<p class="empty">Sin registros en MariaDB</p>`}
    `;
  }

  async #loadScores() {
    try {
      this.scores = await rankingService.getTopScores(10);
      this.error = '';
    } catch (error) {
      this.error = error.message;
    }
  }
}

if (!customElements.get('snk-ranking')) {
  customElements.define('snk-ranking', SnkRanking);
}
