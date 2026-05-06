export const GameState = Object.freeze({
  IDLE: 'idle',
  RUNNING: 'running',
  PAUSED: 'paused',
  GAME_OVER: 'game-over',
  WON: 'won'
});

export const GameEvents = Object.freeze({
  STATE: 'snk:state',
  TICK: 'snk:tick',
  GAS: 'snk:gas',
  SCORE: 'snk:score',
  TITAN: 'snk:titan',
  COLLISION: 'snk:collision',
  GAME_OVER: 'snk:game-over',
  GAME_WIN: 'snk:game-win'
});

export const InputEvents = Object.freeze({
  JUMP: 'snk:input:jump',
  DASH: 'snk:input:dash',
  PAUSE: 'snk:input:pause'
});

export const DEFAULT_CONFIG = Object.freeze({
  gravity: 0.34,
  jumpVelocity: 5.4,
  groundY: 0,
  playerX: 18,
  playerWidth: 8,
  playerHeight: 22,
  speedStart: 0.55,
  speedMax: 1.35,
  speedIncrement: 0.00075,
  targetScore: 300,
  gasMax: 100,
  gasDrainRate: 0.018,
  dashGasCost: 18,
  dashFrames: 22,
  livesMax: 3,
  titanStartGap: 72,
  titanCatchSpeed: 0.35,
  titanRecoverSpeed: 0.08,
  titanDangerFrames: 90,
  obstacleWidth: 8,
  obstacleHeight: 16,
  obstacleHitboxOffsetX: 2.1,
  obstacleHitboxWidth: 4.1,
  obstacleClearanceY: 4.8,
  barrelBreakFrames: 18,
  obstacleSpawnMin: 72,
  obstacleSpawnMax: 116,
  platformWidth: 24,
  platformHeight: 4,
  platformMinY: 16,
  platformMaxY: 28,
  gasPickupWidth: 7,
  gasPickupHeight: 10,
  gasPickupAmount: 24
});

export const DIFFICULTY_CONFIGS = Object.freeze({
  cadete: Object.freeze({
    label: 'Cadete',
    speedStart: 0.5,
    speedMax: 1.18,
    targetScore: 240,
    gasDrainRate: 0.014,
    titanCatchSpeed: 0.28,
    obstacleSpawnMin: 86,
    obstacleSpawnMax: 132
  }),
  soldado: Object.freeze({
    label: 'Soldado',
    speedStart: 0.55,
    speedMax: 1.35,
    targetScore: 300,
    gasDrainRate: 0.018,
    titanCatchSpeed: 0.35,
    obstacleSpawnMin: 72,
    obstacleSpawnMax: 116
  }),
  veterano: Object.freeze({
    label: 'Veterano',
    speedStart: 0.62,
    speedMax: 1.52,
    targetScore: 360,
    gasDrainRate: 0.022,
    titanCatchSpeed: 0.42,
    obstacleSpawnMin: 62,
    obstacleSpawnMax: 102
  })
});
