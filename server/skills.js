export const MAX_COINS = 99999;

export const SKILLS = Object.freeze([
  Object.freeze({ id: 'gasTank', name: 'Tanque extra', cost: 120, text: '+20 gas inicial' }),
  Object.freeze({ id: 'dashSaver', name: 'Dash eficiente', cost: 100, text: '-4 gas por dash' }),
  Object.freeze({ id: 'armor', name: 'Arnes reforzado', cost: 150, text: '+1 vida maxima' }),
  Object.freeze({ id: 'routeMap', name: 'Ruta segura', cost: 180, text: 'Meta 8% mas corta' })
]);

export const DIFFICULTY_REWARD = Object.freeze({
  cadete: Object.freeze({ multiplier: 0.9, cap: 60 }),
  soldado: Object.freeze({ multiplier: 1, cap: 75 }),
  veterano: Object.freeze({ multiplier: 1.15, cap: 90 })
});

export function calculateReward({ score, won, difficulty }) {
  const rule = DIFFICULTY_REWARD[difficulty] ?? DIFFICULTY_REWARD.soldado;
  const base = Math.floor(Math.max(0, Number(score) || 0) / 12) + (won ? 35 : 0);
  return Math.min(rule.cap, Math.max(0, Math.floor(base * rule.multiplier)));
}

export function findSkill(skillId) {
  return SKILLS.find((item) => item.id === skillId);
}
