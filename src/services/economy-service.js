const STORAGE_KEY = 'snk_economy_v1';
const MAX_COINS = 99999;

export const SKILLS = Object.freeze([
  Object.freeze({ id: 'gasTank', name: 'Tanque extra', cost: 120, text: '+20 gas inicial' }),
  Object.freeze({ id: 'dashSaver', name: 'Dash eficiente', cost: 100, text: '-4 gas por dash' }),
  Object.freeze({ id: 'armor', name: 'Arnes reforzado', cost: 150, text: '+1 vida maxima' }),
  Object.freeze({ id: 'routeMap', name: 'Ruta segura', cost: 180, text: 'Meta 8% mas corta' })
]);

const DIFFICULTY_REWARD = Object.freeze({
  cadete: { multiplier: 0.9, cap: 60 },
  soldado: { multiplier: 1, cap: 75 },
  veterano: { multiplier: 1.15, cap: 90 }
});

class EconomyService {
  getState() {
    return this.#read();
  }

  purchase(skillId) {
    const skill = SKILLS.find((item) => item.id === skillId);
    const state = this.#read();
    if (!skill || state.owned.includes(skillId) || state.coins < skill.cost) return { ok: false, state };
    const next = { ...state, coins: state.coins - skill.cost, owned: [...state.owned, skillId] };
    this.#save(next);
    return { ok: true, state: next };
  }

  awardRun({ runId, score, won, difficulty }) {
    const state = this.#read();
    if (!runId || state.claimedRuns.includes(runId)) return { awarded: 0, state };
    const rule = DIFFICULTY_REWARD[difficulty] ?? DIFFICULTY_REWARD.soldado;
    const base = Math.floor(Math.max(0, score) / 12) + (won ? 35 : 0);
    const awarded = Math.min(rule.cap, Math.max(0, Math.floor(base * rule.multiplier)));
    const next = {
      ...state,
      coins: Math.min(MAX_COINS, state.coins + awarded),
      claimedRuns: [...state.claimedRuns.slice(-19), runId]
    };
    this.#save(next);
    return { awarded, state: next };
  }

  getModifiers() {
    const owned = new Set(this.#read().owned);
    return {
      gasMaxBonus: owned.has('gasTank') ? 20 : 0,
      dashGasDiscount: owned.has('dashSaver') ? 4 : 0,
      livesBonus: owned.has('armor') ? 1 : 0,
      targetScoreReduction: owned.has('routeMap') ? 0.08 : 0
    };
  }

  #read() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return {
        coins: Math.min(MAX_COINS, Math.max(0, Number(raw.coins) || 0)),
        owned: Array.isArray(raw.owned) ? raw.owned.filter((id) => SKILLS.some((skill) => skill.id === id)) : [],
        claimedRuns: Array.isArray(raw.claimedRuns) ? raw.claimedRuns.slice(-20) : []
      };
    } catch {
      return { coins: 0, owned: [], claimedRuns: [] };
    }
  }

  #save(state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }
}

export const economyService = new EconomyService();
