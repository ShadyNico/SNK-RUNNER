import { html, LitElement } from 'lit';
import { economyService, SKILLS } from '../../services/economy-service.js';
import { shopStyles } from './snk-shop.styles.js';

export class SnkShop extends LitElement {
  static styles = shopStyles;
  static properties = {
    state: { type: Object }
  };

  constructor() {
    super();
    this.state = economyService.getState();
  }

  render() {
    const owned = new Set(this.state.owned);
    return html`
      <div class="wallet">Coins: ${this.state.coins}</div>
      <p class="hint">Las habilidades compradas se activan automaticamente al iniciar la siguiente carrera.</p>
      <div class="grid">
        ${SKILLS.map((skill) => this.#renderSkill(skill, owned))}
      </div>
    `;
  }

  #renderSkill(skill, owned) {
    const isOwned = owned.has(skill.id);
    const canBuy = this.state.coins >= skill.cost;
    return html`
      <article class="skill">
        <h3>${skill.name}</h3>
        <p>${skill.text}</p>
        <button class=${isOwned ? 'owned' : ''} ?disabled=${isOwned || !canBuy} @click=${() => this.#buy(skill.id)}>
          ${isOwned ? 'Activo' : canBuy ? `${skill.cost} coins` : `Faltan ${skill.cost - this.state.coins}`}
        </button>
      </article>
    `;
  }

  #buy(skillId) {
    const result = economyService.purchase(skillId);
    this.state = result.state;
    this.dispatchEvent(new CustomEvent('snk:economy-change', { detail: result.state, bubbles: true, composed: true }));
  }
}

if (!customElements.get('snk-shop')) {
  customElements.define('snk-shop', SnkShop);
}
