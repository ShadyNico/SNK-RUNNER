import { html, LitElement } from 'lit';
import { economyService, SKILLS } from '../../services/economy-service.js';
import { shopStyles } from './snk-shop.styles.js';

// Validacion 1.3.1 y 1.3.2: tienda autonoma con estado reactivo recibido
// desde <snk-app> mediante property binding (.state=${...}).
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
        <!-- Validacion 1.3.2 y 1.3.3: binding booleano y listener declarativo. -->
        <button class=${isOwned ? 'owned' : ''} ?disabled=${isOwned || !canBuy} @click=${() => this.#buy(skill.id)}>
          ${isOwned ? 'Activo' : canBuy ? `${skill.cost} coins` : `Faltan ${skill.cost - this.state.coins}`}
        </button>
      </article>
    `;
  }

  #buy(skillId) {
    const result = economyService.purchase(skillId);
    this.state = result.state;
    // Validacion 1.3.3: evento personalizado que atraviesa el Shadow DOM.
    this.dispatchEvent(new CustomEvent('snk:economy-change', { detail: result.state, bubbles: true, composed: true }));
  }
}

if (!customElements.get('snk-shop')) {
  // Validacion 1.2.1: registro del Custom Element <snk-shop>.
  customElements.define('snk-shop', SnkShop);
}
