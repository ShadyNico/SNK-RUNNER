import { apiClient } from './api-client.js';

export const SKILLS = Object.freeze([
  Object.freeze({ id: 'gasTank', name: 'Tanque extra', cost: 120, text: '+20 gas inicial' }),
  Object.freeze({ id: 'dashSaver', name: 'Dash eficiente', cost: 100, text: '-4 gas por dash' }),
  Object.freeze({ id: 'armor', name: 'Arnes reforzado', cost: 150, text: '+1 vida maxima' }),
  Object.freeze({ id: 'routeMap', name: 'Ruta segura', cost: 180, text: 'Meta 8% mas corta' })
]);

const EMPTY_STATE = Object.freeze({ coins: 0, owned: [] });

class EconomyService {
  #state = { ...EMPTY_STATE };
  #user = null;

  getState() {
    return { ...this.#state, owned: [...this.#state.owned] };
  }

  getUser() {
    return this.#user ? { ...this.#user } : null;
  }

  async loadSession() {
    const session = await apiClient.get('/me');
    this.#user = session.user;
    this.#state = this.#normalize(session.economy);
    return { user: this.getUser(), economy: this.getState() };
  }

  async register(credentials) {
    const session = await apiClient.post('/auth/register', credentials);
    this.#user = session.user;
    this.#state = this.#normalize(session.economy);
    return { user: this.getUser(), economy: this.getState() };
  }

  async login(credentials) {
    const session = await apiClient.post('/auth/login', credentials);
    this.#user = session.user;
    this.#state = this.#normalize(session.economy);
    return { user: this.getUser(), economy: this.getState() };
  }

  async logout() {
    await apiClient.post('/auth/logout');
    this.#user = null;
    this.#state = { ...EMPTY_STATE };
    return { user: null, economy: this.getState() };
  }

  async purchase(skillId) {
    const result = await apiClient.post('/economy/purchase', { skillId });
    this.#state = this.#normalize(result.state);
    return { ok: true, state: this.getState() };
  }

  async awardRun({ runId, score, won, difficulty, coinsCollected = 0, monedasRecolectadas = coinsCollected }) {
    const result = await apiClient.post('/runs/award', {
      runId,
      score,
      won,
      difficulty,
      coinsCollected,
      monedasRecolectadas
    });
    this.#state = this.#normalize(result.state);
    return { awarded: result.awarded || 0, state: this.getState() };
  }

  getModifiers() {
    const owned = new Set(this.#state.owned);
    return {
      gasMaxBonus: owned.has('gasTank') ? 20 : 0,
      dashGasDiscount: owned.has('dashSaver') ? 4 : 0,
      livesBonus: owned.has('armor') ? 1 : 0,
      targetScoreReduction: owned.has('routeMap') ? 0.08 : 0
    };
  }

  #normalize(state = {}) {
    return {
      coins: Math.max(0, Number(state.coins) || 0),
      owned: Array.isArray(state.owned) ? state.owned.filter((id) => SKILLS.some((skill) => skill.id === id)) : []
    };
  }
}

export const economyService = new EconomyService();
