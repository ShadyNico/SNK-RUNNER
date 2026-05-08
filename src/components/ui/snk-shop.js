import { html, LitElement } from 'lit';
import { economyService, SKILLS } from '../../services/economy-service.js';
import { shopStyles } from './snk-shop.styles.js';

export class SnkShop extends LitElement {
  static styles = shopStyles;
  static properties = {
    state: { type: Object },
    error: { state: true }
  };

  constructor() {
    super();
    this.state = economyService.getState();
    this.error = '';
  }

  render() {
    const owned = new Set(this.state.owned);
    return html`
      <section class="shop-terminal">
        <p class="hint">Compra habilidades para usarlas en la proxima carrera. Al terminar, se liberan para poder comprarlas otra vez.</p>
        ${this.error ? html`<p class="error">${this.error}</p>` : ''}
        <div class="grid">
          ${SKILLS.map((skill) => this.#renderSkill(skill, owned))}
        </div>
      </section>
    `;
  }

  #renderSkill(skill, owned) {
    const isOwned = owned.has(skill.id);
    const canBuy = this.state.coins >= skill.cost;
    return html`
      <article class="skill">
        <div class="skill-screen">
          <span class="skill-icon" aria-hidden="true"></span>
          <h3>${skill.name}</h3>
          <p>${skill.text}</p>
        </div>
        <button class=${isOwned ? 'owned' : canBuy ? 'available' : 'locked'} ?disabled=${isOwned || !canBuy} @click=${() => this.#buy(skill.id)}>
          ${isOwned ? 'Lista' : canBuy ? `${skill.cost} coins` : `Faltan ${skill.cost - this.state.coins}`}
        </button>
      </article>
    `;
  }

  async #buy(skillId) {
    try {
      const result = await economyService.purchase(skillId);
      this.error = '';
      this.state = result.state;
      this.dispatchEvent(new CustomEvent('snk:economy-change', { detail: result.state, bubbles: true, composed: true }));
    } catch (error) {
      this.error = error.message;
    }
  }
}

if (!customElements.get('snk-shop')) {
  customElements.define('snk-shop', SnkShop);
}
