import { DEFAULT_CONFIG, DIFFICULTY_CONFIGS, GameEvents, GameState } from './game-constants.js';

class GameEngine extends EventTarget {
  #config = DEFAULT_CONFIG;
  #state = GameState.IDLE;
  #rafId = 0;
  #lastTs = 0;
  #player = {};
  #obstacles = [];
  #speed = 0;
  #gas = 100;
  #lives = 3;
  #score = 0;
  #titanGap = 72;
  #dangerFrames = 0;
  #spawnDistance = 90;

  constructor() {
    super();
    this.reset();
  }

  start(difficulty = 'soldado', modifiers = {}) {
    const preset = DIFFICULTY_CONFIGS[difficulty] ?? DIFFICULTY_CONFIGS.soldado;
    const baseConfig = { ...DEFAULT_CONFIG, ...preset, difficulty };
    this.#config = Object.freeze({
      ...baseConfig,
      gasMax: baseConfig.gasMax + (modifiers.gasMaxBonus || 0),
      livesMax: Math.min(5, baseConfig.livesMax + (modifiers.livesBonus || 0)),
      dashGasCost: Math.max(8, baseConfig.dashGasCost - (modifiers.dashGasDiscount || 0)),
      targetScore: Math.round(baseConfig.targetScore * (1 - (modifiers.targetScoreReduction || 0)))
    });
    this.reset();
    this.#state = GameState.RUNNING;
    this.#emit(GameEvents.STATE, { state: this.#state });
    this.#lastTs = performance.now();
    this.#rafId = requestAnimationFrame(this.#loop);
  }

  pause() {
    if (this.#state !== GameState.RUNNING) return;
    this.#state = GameState.PAUSED;
    cancelAnimationFrame(this.#rafId);
    this.#emit(GameEvents.STATE, { state: this.#state });
  }

  resume() {
    if (this.#state !== GameState.PAUSED) return;
    this.#state = GameState.RUNNING;
    this.#lastTs = performance.now();
    this.#rafId = requestAnimationFrame(this.#loop);
    this.#emit(GameEvents.STATE, { state: this.#state });
  }

  stop() {
    cancelAnimationFrame(this.#rafId);
    this.#state = GameState.IDLE;
    this.#emit(GameEvents.STATE, { state: this.#state });
  }

  reset() {
    const c = this.#config;
    this.#speed = c.speedStart;
    this.#gas = c.gasMax;
    this.#lives = c.livesMax;
    this.#score = 0;
    this.#titanGap = c.titanStartGap;
    this.#dangerFrames = 0;
    this.#spawnDistance = c.obstacleSpawnMin;
    this.#obstacles = [];
    this.#player = { y: c.groundY, vy: 0, isGrounded: true, dashFrames: 0 };
  }

  jump() {
    if (this.#state !== GameState.RUNNING || !this.#player.isGrounded) return false;
    this.#player.vy = this.#config.jumpVelocity;
    this.#player.isGrounded = false;
    return true;
  }

  triggerDash() {
    if (this.#state !== GameState.RUNNING || this.#gas < this.#config.dashGasCost) return false;
    this.#gas -= this.#config.dashGasCost;
    this.#player.dashFrames = this.#config.dashFrames;
    this.#emit(GameEvents.GAS, { gas: this.#gas });
    return true;
  }

  togglePause() {
    if (this.#state === GameState.RUNNING) this.pause();
    else if (this.#state === GameState.PAUSED) this.resume();
  }

  registerCollision() {
    this.#dangerFrames = this.#config.titanDangerFrames;
    this.#lives = Math.max(0, this.#lives - 1);
    this.#speed = Math.max(this.#config.speedStart, this.#speed - 1.6);
    this.#emit(GameEvents.COLLISION, { lives: this.#lives });
    if (this.#lives <= 0) this.#gameOver('no_lives');
  }

  getSnapshot() {
    return this.#snapshot();
  }

  #loop = (ts) => {
    const dt = Math.min((ts - this.#lastTs) / 16.67, 3);
    this.#lastTs = ts;
    this.#step(dt);
    if (this.#state === GameState.RUNNING) this.#rafId = requestAnimationFrame(this.#loop);
  };

  #step(dt) {
    this.#speed = Math.min(this.#config.speedMax, this.#speed + this.#config.speedIncrement * dt);
    this.#stepPlayer(dt);
    this.#stepGas(dt);
    this.#stepTitan(dt);
    this.#stepObstacles(dt);
    this.#score += this.#speed * dt * 0.12;
    if (this.#score >= this.#config.targetScore) {
      this.#gameWin();
      return;
    }
    this.#emit(GameEvents.SCORE, { score: Math.floor(this.#score) });
    this.#emit(GameEvents.TICK, this.#snapshot());
  }

  #stepPlayer(dt) {
    const p = this.#player;
    p.y += p.vy * dt;
    p.vy -= this.#config.gravity * dt;
    if (p.y <= this.#config.groundY) {
      p.y = this.#config.groundY;
      p.vy = 0;
      p.isGrounded = true;
    }
    p.dashFrames = Math.max(0, p.dashFrames - dt);
  }

  #stepGas(dt) {
    this.#gas = Math.max(0, this.#gas - this.#config.gasDrainRate * dt);
    this.#emit(GameEvents.GAS, { gas: this.#gas });
    if (this.#gas <= 0) this.#gameOver('gas_depleted');
  }

  #stepTitan(dt) {
    if (this.#dangerFrames > 0) {
      this.#dangerFrames = Math.max(0, this.#dangerFrames - dt);
      this.#titanGap -= this.#config.titanCatchSpeed * dt;
    } else {
      this.#titanGap = Math.min(this.#config.titanStartGap, this.#titanGap + this.#config.titanRecoverSpeed * dt);
    }
    this.#emit(GameEvents.TITAN, { titanGap: this.#titanGap });
    if (this.#titanGap <= 0) this.#gameOver('titan_caught');
  }

  #stepObstacles(dt) {
    const travel = this.#speed * dt;
    this.#spawnDistance -= travel;
    if (this.#spawnDistance <= 0) this.#spawnObstacle();
    this.#obstacles = this.#obstacles.map((item) => ({ ...item, x: item.x - travel })).filter((item) => item.x > -14 && !item.hit);
    this.#obstacles.forEach((item) => this.#checkCollision(item));
  }

  #spawnObstacle() {
    const c = this.#config;
    this.#obstacles.push({ id: crypto.randomUUID(), x: 108, y: 0, width: c.obstacleWidth, height: c.obstacleHeight, hit: false });
    this.#spawnDistance = c.obstacleSpawnMin + Math.random() * (c.obstacleSpawnMax - c.obstacleSpawnMin);
  }

  #checkCollision(item) {
    const c = this.#config;
    const p = this.#player;
    const hitX = c.playerX < item.x + item.width && c.playerX + c.playerWidth > item.x;
    const hitY = p.y <= c.obstacleClearanceY;
    if (!hitX || !hitY) return;
    item.hit = true;
    if (p.dashFrames <= 0) this.registerCollision();
    else this.#gas = Math.min(c.gasMax, this.#gas + 4);
  }

  #gameOver(reason) {
    if (this.#state === GameState.GAME_OVER) return;
    cancelAnimationFrame(this.#rafId);
    this.#state = GameState.GAME_OVER;
    this.#emit(GameEvents.GAME_OVER, { reason, finalScore: Math.floor(this.#score) });
  }

  #gameWin() {
    if (this.#state !== GameState.RUNNING) return;
    cancelAnimationFrame(this.#rafId);
    this.#state = GameState.WON;
    this.#emit(GameEvents.TICK, this.#snapshot());
    this.#emit(GameEvents.GAME_WIN, { finalScore: Math.floor(this.#score), targetScore: this.#config.targetScore });
  }

  #snapshot() {
    return {
      state: this.#state,
      speed: this.#speed,
      gas: this.#gas,
      lives: this.#lives,
      livesMax: this.#config.livesMax,
      titanGap: this.#titanGap,
      score: Math.floor(this.#score),
      targetScore: this.#config.targetScore,
      progress: Math.min(100, (this.#score / this.#config.targetScore) * 100),
      difficulty: this.#config.difficulty,
      difficultyLabel: this.#config.label,
      activeSkills: this.#config.activeSkills ?? [],
      player: { ...this.#player },
      obstacles: this.#obstacles.map((item) => ({ ...item }))
    };
  }

  #emit(type, detail) {
    this.dispatchEvent(new CustomEvent(type, { detail }));
  }
}

export const engine = new GameEngine();
export { GameEngine, GameEvents, GameState };
