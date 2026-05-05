export const GameState = Object.freeze({
  IDLE: 'idle',
  RUNNING: 'running',
  PAUSED: 'paused',
  GAME_OVER: 'game-over'
});

export const GameEvents = Object.freeze({
  STATE: 'snk:state',
  TICK: 'snk:tick',
  GAS: 'snk:gas',
  SCORE: 'snk:score',
  TITAN: 'snk:titan',
  COLLISION: 'snk:collision',
  GAME_OVER: 'snk:game-over'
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
  obstacleSpawnMin: 72,
  obstacleSpawnMax: 116
});
