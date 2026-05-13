import { DEFAULT_CONFIG, DIFFICULTY_CONFIGS, GameEvents, GameState } from './game-constants.js';

/**
 * Motor central del juego. Extiende EventTarget para comunicar el estado a los
 * Web Components sin acoplar la fisica al DOM. La UI escucha eventos y renderiza.
 */
// TEMARIO 1.1.2 FUNCIONALIDAD:
// Como lo hace: esta clase contiene la logica jugable real: loop, fisica,
// colisiones, monedas, victoria, derrota y eventos para la UI.
class GameEngine extends EventTarget {
  // Configuracion activa, congelada al iniciar la carrera para evitar mutaciones accidentales.
  #config = DEFAULT_CONFIG;
  // Estado finito del juego: idle, running, paused, game over o win.
  #state = GameState.IDLE;
  // Identificador del requestAnimationFrame, necesario para pausar o detener el loop.
  #rafId = 0;
  // Timestamp anterior usado para calcular delta time independiente del framerate.
  #lastTs = 0;
  // Estado fisico del jugador: posicion, velocidad, dash y plataforma actual.
  #player = {};
  // Entidades activas del mundo: obstaculos, plataformas, monedas y pickups.
  #obstacles = [];
  // Velocidad horizontal del mundo; aumenta progresivamente para escalar dificultad.
  #speed = 0;
  #gas = 100;
  #lives = 3;
  #score = 0;
  // Monedas recogidas en la carrera actual; este valor se manda al ranking.
  #coinsCollected = 0;
  #titanGap = 72;
  #dangerFrames = 0;
  #spawnDistance = 90;
  #spawnCount = 0;

  constructor() {
    super();
    this.reset();
  }

  start(difficulty = 'soldado', modifiers = {}) {
    // Selecciona la configuracion por dificultad y aplica mejoras compradas.
    const preset = DIFFICULTY_CONFIGS[difficulty] ?? DIFFICULTY_CONFIGS.soldado;
    const baseConfig = { ...DEFAULT_CONFIG, ...preset, difficulty };
    this.#config = Object.freeze({
      ...baseConfig,
      gasMax: baseConfig.gasMax + (modifiers.gasMaxBonus || 0),
      livesMax: Math.min(5, baseConfig.livesMax + (modifiers.livesBonus || 0)),
      dashGasCost: Math.max(8, baseConfig.dashGasCost - (modifiers.dashGasDiscount || 0)),
      targetScore: Math.round(baseConfig.targetScore * (1 - (modifiers.targetScoreReduction || 0)))
    });
    // Reinicia toda la simulacion antes de pasar a RUNNING.
    this.reset();
    this.#state = GameState.RUNNING;
    // Notifica a Lit que debe mostrar HUD/juego activo.
    this.#emit(GameEvents.STATE, { state: this.#state });
    this.#lastTs = performance.now();
    // Inicia el loop con requestAnimationFrame para sincronizar con el navegador.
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
    // Variables economicas y de progreso se reinician por carrera.
    this.#speed = c.speedStart;
    this.#gas = c.gasMax;
    this.#lives = c.livesMax;
    this.#score = 0;
    this.#coinsCollected = 0;
    this.#titanGap = c.titanStartGap;
    this.#dangerFrames = 0;
    this.#spawnDistance = c.obstacleSpawnMin;
    this.#spawnCount = 0;
    this.#obstacles = [];
    // El jugador inicia en suelo con historial de posicion para resolver colisiones por eje.
    this.#player = {
      x: c.playerX,
      previousX: c.playerX,
      y: c.groundY,
      previousY: c.groundY,
      vx: 0,
      vy: 0,
      isGrounded: true,
      dashFrames: 0,
      platformId: null
    };
  }

  jump() {
    // Solo se permite saltar cuando el motor corre y el jugador esta apoyado.
    if (this.#state !== GameState.RUNNING || !this.#player.isGrounded) return false;
    this.#player.vy = this.#config.jumpVelocity;
    this.#player.isGrounded = false;
    this.#player.platformId = null;
    return true;
  }

  triggerDash() {
    // El dash consume gas; devolver false permite que la UI no reproduzca sonido si falla.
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
    // Snapshot publico de solo lectura logica para que los componentes rendericen.
    return this.#snapshot();
  }

  #loop = (ts) => {
    // TEMARIO 1.1.2 FUNCIONALIDAD:
    // Como lo hace: requestAnimationFrame ejecuta el game loop sincronizado al navegador.
    // Delta normalizado a frames de 60 FPS. El limite evita saltos enormes tras pestañas inactivas.
    const dt = Math.min((ts - this.#lastTs) / 16.67, 3);
    this.#lastTs = ts;
    this.#step(dt);
    if (this.#state === GameState.RUNNING) this.#rafId = requestAnimationFrame(this.#loop);
  };

  #step(dt) {
    // Orden del frame: mundo, eje X, colision X, eje Y, colision Y, interacciones.
    // Separar ejes evita que un choque lateral se interprete como aterrizaje.
    this.#speed = Math.min(this.#config.speedMax, this.#speed + this.#config.speedIncrement * dt);
    this.#stepWorld(dt);
    this.#stepPlayerX(dt);
    this.#resolvePlatformXCollisions();
    this.#stepPlayerY(dt);
    this.#resolvePlatformYCollisions();
    this.#checkWorldInteractions();
    this.#stepGas(dt);
    if (this.#state !== GameState.RUNNING) return;
    this.#stepTitan(dt);
    if (this.#state !== GameState.RUNNING) return;
    this.#score += this.#speed * dt * 0.12;
    if (this.#score >= this.#config.targetScore) {
      // Al alcanzar la meta se detiene el loop y se emite GAME_WIN con datos del run.
      this.#gameWin();
      return;
    }
    this.#emit(GameEvents.SCORE, { score: Math.floor(this.#score) });
    this.#emit(GameEvents.TICK, this.#snapshot());
  }

  #stepPlayerX(dt) {
    const p = this.#player;
    const c = this.#config;
    // previousX se conserva para saber desde que lado entro a una plataforma.
    p.previousX = p.x;
    const targetX = p.dashFrames > 0 ? c.playerX + c.dashMaxOffset : c.playerX;
    const delta = targetX - p.x;
    const maxStep = (p.dashFrames > 0 ? c.dashMoveSpeed : c.dashReturnSpeed) * dt;
    const step = Math.abs(delta) <= maxStep ? delta : Math.sign(delta) * maxStep;
    p.x = Math.max(c.playerMinX, p.x + step);
    p.vx = dt > 0 ? step / dt : 0;
    p.dashFrames = Math.max(0, p.dashFrames - dt);
  }

  #stepPlayerY(dt) {
    const p = this.#player;
    // previousY permite resolver aterrizajes comparando borde anterior vs borde actual.
    p.previousY = p.y;
    p.y += p.vy * dt;
    p.vy -= this.#config.gravity * dt;
    // Se asume en aire hasta que la resolucion vertical confirme suelo/plataforma.
    p.isGrounded = false;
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

  #stepWorld(dt) {
    const travel = this.#speed * dt;
    // El mundo se desplaza hacia la izquierda; el jugador permanece casi fijo en pantalla.
    this.#spawnDistance -= travel;
    if (this.#spawnDistance <= 0) this.#spawnObstacle();
    this.#obstacles = this.#obstacles
      .map((item) => ({
        ...item,
        prevX: item.x,
        x: item.x - travel,
        breakFrames: item.breakFrames ? Math.max(0, item.breakFrames - dt) : 0
      }))
      .filter((item) => item.x > -(item.width || 14) - 10 && !item.hit && (!item.broken || item.breakFrames > 0));
  }

  #checkWorldInteractions() {
    this.#obstacles.forEach((item) => this.#checkCollision(item));
    this.#obstacles = this.#obstacles.filter((item) => !item.hit);
  }

  #spawnObstacle() {
    const c = this.#config;
    this.#spawnCount += 1;
    const type = this.#nextSpawnType();
    // El generador alterna rutas: plataformas, gas, monedas y barriles.
    if (type === 'platform') {
      this.#spawnPlatformCluster();
    } else if (type === 'gas') {
      this.#obstacles.push({
        id: crypto.randomUUID(),
        type,
        x: 108,
        y: Math.random() > 0.45 ? 17 : 4,
        width: c.gasPickupWidth,
        height: c.gasPickupHeight,
        hit: false
      });
      this.#spawnCoinTrail(114, Math.random() > 0.5 ? 9 : 17, 3);
    } else if (type === 'coins') {
      this.#spawnCoinTrail(108, Math.random() > 0.5 ? 9 : 18, 5);
    } else {
      this.#obstacles.push({
        id: crypto.randomUUID(),
        type: 'barrel',
        x: 108,
        y: 0,
        width: c.obstacleWidth,
        height: c.obstacleHeight,
        hitboxOffsetX: c.obstacleHitboxOffsetX,
        hitboxWidth: c.obstacleHitboxWidth,
        hit: false
      });
      this.#spawnCoinTrail(119, 11, 3);
    }
    this.#spawnDistance = c.obstacleSpawnMin + Math.random() * (c.obstacleSpawnMax - c.obstacleSpawnMin);
  }

  #nextSpawnType() {
    if (this.#spawnCount % 7 === 0) return 'gas';
    if (this.#spawnCount % 5 === 0) return 'coins';
    // El loop prioriza tejados para que la carrera se sienta como juego de plataformas:
    // dos de cada tres spawns son techos y el resto mantiene barriles/recursos.
    if (this.#spawnCount % 3 !== 1 || Math.random() > 0.42) return 'platform';
    return 'barrel';
  }

  #spawnPlatformCluster() {
    const c = this.#config;
    const platformCount = this.#spawnCount % 6 === 0 || Math.random() > 0.58 ? 2 : 1;
    let nextX = 108;
    let previousY = null;
    for (let index = 0; index < platformCount; index += 1) {
      // Las rutas altas premian saltos/dash, pero las alturas se escalonan para que
      // haya una lectura clara de plataformas y no saltos imposibles.
      const isHighRoute = this.#spawnCount % 4 === 0 || Math.random() > 0.54;
      const targetY = isHighRoute
        ? this.#randomBetween(c.platformHighY, c.platformMaxY)
        : this.#randomBetween(c.platformMinY, c.platformMidY);
      const y = previousY === null ? targetY : this.#clamp(targetY, previousY - 9, previousY + 8);
      const width = this.#randomBetween(c.platformMinWidth, c.platformMaxWidth);
      const platform = {
        id: crypto.randomUUID(),
        type: 'platform',
        x: nextX,
        y,
        width,
        height: c.platformHeight + this.#randomBetween(-1.2, 1.6),
        highRoute: isHighRoute,
        roofVariant: this.#randomRoofVariant(),
        damageLevel: this.#randomInt(1, 3),
        tilt: this.#randomBetween(-1.4, 1.4).toFixed(2),
        hit: false
      };
      this.#obstacles.push(platform);
      this.#spawnCoinArc(platform, isHighRoute ? this.#randomInt(4, c.coinArcMax) : this.#randomInt(c.coinArcMin, 4));
      previousY = y;
      nextX += width + this.#randomBetween(c.platformClusterGapMin, c.platformClusterGapMax);
    }
  }

  #spawnCoinArc(platform, count) {
    const c = this.#config;
    const safeCount = Math.max(1, count);
    const spacing = platform.width / (safeCount + 1);
    for (let index = 0; index < safeCount; index += 1) {
      const ratio = safeCount === 1 ? 0.5 : index / (safeCount - 1);
      const arc = Math.sin(ratio * Math.PI) * (platform.highRoute ? 6 : 4);
      this.#spawnCoin({
        x: platform.x + spacing * (index + 1) - c.coinWidth / 2,
        y: platform.y + 7 + arc
      });
    }
  }

  #spawnCoinTrail(x, y, count) {
    const c = this.#config;
    for (let index = 0; index < count; index += 1) {
      this.#spawnCoin({
        x: x + index * 5.8,
        y: y + (index % 2 === 0 ? 0 : 3)
      });
    }
  }

  #spawnCoin({ x, y }) {
    const c = this.#config;
    this.#obstacles.push({
      id: crypto.randomUUID(),
      type: 'coin',
      x,
      y,
      width: c.coinWidth,
      height: c.coinHeight,
      hit: false
    });
  }

  #checkCollision(item) {
    if (item.type === 'platform') return;
    if (item.type === 'coin') {
      this.#collectCoin(item);
      return;
    }
    if (item.type === 'gas') {
      this.#collectGas(item);
      return;
    }
    const c = this.#config;
    const p = this.#player;
    const playerBox = this.#playerBox();
    const itemBox = this.#itemBox(item);
    if (!this.#overlaps(playerBox, itemBox)) return;
    if (playerBox.bottom > c.obstacleClearanceY) return;
    if (p.dashFrames > 0) {
      this.#breakBarrel(item);
      return;
    }
    item.hit = true;
    this.registerCollision();
  }

  #breakBarrel(item) {
    item.type = 'barrel';
    item.broken = true;
    item.breakFrames = this.#config.barrelBreakFrames;
    this.#gas = Math.min(this.#config.gasMax, this.#gas + 4);
    this.#emit(GameEvents.GAS, { gas: this.#gas });
  }

  #collectGas(item) {
    const c = this.#config;
    if (!this.#overlaps(this.#playerBox(2), this.#itemBox(item, { top: 7 }))) return;
    item.hit = true;
    this.#gas = Math.min(c.gasMax, this.#gas + c.gasPickupAmount);
    this.#emit(GameEvents.GAS, { gas: this.#gas });
  }

  #collectCoin(item) {
    const padding = this.#config.coinPickupPadding;
    if (!this.#overlaps(this.#playerBox(padding), this.#itemBox(item, { top: padding, right: padding, bottom: padding, left: padding }))) return;
    item.hit = true;
    // Esta variable es la fuente de verdad de coins del run para victoria/game over/ranking.
    this.#coinsCollected += 1;
    this.#emit(GameEvents.COIN, {
      coinsCollected: this.#coinsCollected,
      monedasRecolectadas: this.#coinsCollected,
      coinId: item.id
    });
  }

  #resolvePlatformXCollisions() {
    // TEMARIO 1.1.2 FUNCIONALIDAD:
    // Como lo hace: aplica AABB por eje X para bloquear choques laterales.
    const p = this.#player;
    const c = this.#config;
    const platforms = this.#solidPlatforms();
    if (!platforms.length) return;

    for (const platform of platforms) {
      // AABB horizontal: primero se detecta solapamiento actual y luego se verifica
      // desde que lado venia el jugador usando la posicion anterior.
      const platformBox = this.#itemBox(platform);
      const previousPlatformBox = this.#previousItemBox(platform);
      const previousPlayerBox = this.#playerBoxAt(p.previousX, p.y);
      const currentPlayerBox = this.#playerBox();

      if (!this.#overlaps(currentPlayerBox, platformBox)) continue;
      if (!this.#verticalOverlap(currentPlayerBox, platformBox, 0.5)) continue;

      const hitLeftFace = previousPlayerBox.right <= previousPlatformBox.left + 0.5
        && currentPlayerBox.right > platformBox.left;
      if (hitLeftFace) {
        // Bloquea avance lateral: ajusta X al borde, cancela velocidad y corta dash.
        p.x = Math.max(c.playerMinX, platformBox.left - c.playerHitboxOffsetX - c.playerHitboxWidth - 0.12);
        p.vx = 0;
        p.dashFrames = 0;
        return;
      }

      const hitRightFace = previousPlayerBox.left >= previousPlatformBox.right - 0.5
        && currentPlayerBox.left < platformBox.right;
      if (hitRightFace) {
        // Evita que el jugador sea arrastrado por la plataforma al tocar su lateral derecho.
        p.x = platformBox.right - c.playerHitboxOffsetX + 0.12;
        p.vx = 0;
        return;
      }
    }
  }

  #resolvePlatformYCollisions() {
    // TEMARIO 1.1.2 FUNCIONALIDAD:
    // Como lo hace: aplica AABB por eje Y para aterrizar sobre plataformas.
    const p = this.#player;
    const c = this.#config;
    // Se ordena por altura para que la plataforma mas cercana al jugador resuelva primero.
    const platforms = this.#solidPlatforms().sort((a, b) => b.y - a.y);

    for (const platform of platforms) {
      const platformBox = this.#itemBox(platform);
      const previousPlayerBox = this.#playerBoxAt(p.x, p.previousY);
      const currentPlayerBox = this.#playerBox();
      if (!this.#horizontalOverlap(currentPlayerBox, platformBox)) continue;

      const landing = p.vy <= 0
        && previousPlayerBox.bottom >= platformBox.top - 0.5
        && currentPlayerBox.bottom <= platformBox.top + 2.2;
      if (landing) {
        // Aterrizaje: fija la base del jugador exactamente sobre la superficie.
        p.y = platformBox.top;
        p.vy = 0;
        p.isGrounded = true;
        p.platformId = platform.id;
        return;
      }

      const hitUnderside = p.vy > 0
        && previousPlayerBox.top <= platformBox.bottom + 0.5
        && currentPlayerBox.top >= platformBox.bottom - 0.5;
      if (hitUnderside) {
        // Golpe desde abajo: corta el ascenso sin marcar al jugador como grounded.
        p.y = platformBox.bottom - c.playerHeight - 0.12;
        p.vy = 0;
        p.platformId = null;
        return;
      }
    }

    if (p.y <= c.groundY) {
      // Suelo global del escenario, usado como fallback cuando no hay plataforma.
      p.y = c.groundY;
      p.vy = 0;
      p.isGrounded = true;
      p.platformId = null;
      return;
    }

    p.platformId = null;
  }

  #playerX() {
    return this.#player.x ?? this.#config.playerX;
  }

  #playerBox(padding = 0) {
    return this.#playerBoxAt(this.#playerX(), this.#player.y, padding);
  }

  #playerBoxAt(x, y, padding = 0) {
    const c = this.#config;
    // Hitbox estrecha: ignora capa/espacio vacio del sprite para caidas precisas en bordes.
    const left = x + c.playerHitboxOffsetX;
    const bottom = y + c.playerHitboxOffsetY;
    return {
      left: left - padding,
      right: left + c.playerHitboxWidth + padding,
      bottom: bottom - padding,
      top: bottom + c.playerHitboxHeight + padding
    };
  }

  #playerFullBox() {
    const c = this.#config;
    const x = this.#playerX();
    const y = this.#player.y;
    return {
      left: x,
      right: x + c.playerWidth,
      bottom: y,
      top: y + c.playerHeight
    };
  }

  #itemBox(item, padding = {}) {
    const leftPad = padding.left ?? 0;
    const rightPad = padding.right ?? 0;
    const bottomPad = padding.bottom ?? 0;
    const topPad = padding.top ?? 0;
    const baseLeft = item.x + (item.hitboxOffsetX ?? 0);
    const baseWidth = item.hitboxWidth ?? item.width;
    if (item.type === 'platform') {
      // En plataformas, y representa la cara superior: bottom se calcula restando altura.
      return {
        left: item.x - leftPad,
        right: item.x + item.width + rightPad,
        bottom: item.y - item.height - bottomPad,
        top: item.y + topPad
      };
    }
    return {
      left: baseLeft - leftPad,
      right: baseLeft + baseWidth + rightPad,
      bottom: (item.y || 0) - bottomPad,
      top: (item.y || 0) + item.height + topPad
    };
  }

  #previousItemBox(item) {
    return this.#itemBox({ ...item, x: item.prevX ?? item.x });
  }

  #overlaps(a, b) {
    return a.left < b.right && a.right > b.left && a.bottom < b.top && a.top > b.bottom;
  }

  #horizontalOverlap(a, b, inset = 0) {
    return a.left < b.right - inset && a.right > b.left + inset;
  }

  #verticalOverlap(a, b, inset = 0) {
    return a.bottom < b.top - inset && a.top > b.bottom + inset;
  }

  #solidPlatforms() {
    return this.#obstacles.filter((item) => item.type === 'platform' && !item.hit);
  }

  #randomRoofVariant() {
    const variants = ['roof-red', 'roof-slate', 'roof-timber'];
    return variants[this.#randomInt(0, variants.length - 1)];
  }

  #clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  #randomBetween(min, max) {
    return min + Math.random() * (max - min);
  }

  #randomInt(min, max) {
    return Math.floor(this.#randomBetween(min, max + 1));
  }

  #gameOver(reason) {
    if (this.#state === GameState.GAME_OVER) return;
    cancelAnimationFrame(this.#rafId);
    this.#state = GameState.GAME_OVER;
    // Payload final: incluye score y monedas recolectadas para pantallas y backend.
    this.#emit(GameEvents.GAME_OVER, {
      reason,
      finalScore: Math.floor(this.#score),
      coinsCollected: this.#coinsCollected,
      monedasRecolectadas: this.#coinsCollected
    });
  }

  #gameWin() {
    if (this.#state !== GameState.RUNNING) return;
    cancelAnimationFrame(this.#rafId);
    this.#state = GameState.WON;
    this.#emit(GameEvents.TICK, this.#snapshot());
    // Evento de victoria con el mismo contrato de datos que game over.
    this.#emit(GameEvents.GAME_WIN, {
      finalScore: Math.floor(this.#score),
      targetScore: this.#config.targetScore,
      coinsCollected: this.#coinsCollected,
      monedasRecolectadas: this.#coinsCollected
    });
  }

  #snapshot() {
    // Estructura serializable que desacopla estado interno privado de la capa visual.
    return {
      state: this.#state,
      speed: this.#speed,
      gas: this.#gas,
      gasMax: this.#config.gasMax,
      lives: this.#lives,
      livesMax: this.#config.livesMax,
      titanGap: this.#titanGap,
      score: Math.floor(this.#score),
      coinsCollected: this.#coinsCollected,
      monedasRecolectadas: this.#coinsCollected,
      targetScore: this.#config.targetScore,
      progress: Math.min(100, (this.#score / this.#config.targetScore) * 100),
      difficulty: this.#config.difficulty,
      difficultyLabel: this.#config.label,
      activeSkills: this.#config.activeSkills ?? [],
      player: {
        ...this.#player,
        x: this.#playerX(),
        dashOffset: this.#playerX() - this.#config.playerX,
        // hitbox y fullBox permiten depuracion visual sin exponer mutadores del motor.
        hitbox: this.#playerBox(),
        fullBox: this.#playerFullBox()
      },
      obstacles: this.#obstacles.map((item) => ({
        ...item,
        hitbox: this.#itemBox(item)
      }))
    };
  }

  #emit(type, detail) {
    // TEMARIO 1.3.3 EVENTOS Y LISTENERS PRACT-EXP:
    // Como lo hace: usa CustomEvent para que los Web Components reaccionen sin acoplarse al motor.
    // Canal de salida del motor: Web Components escuchan estos CustomEvents.
    this.dispatchEvent(new CustomEvent(type, { detail }));
  }
}

// Singleton usado por todos los componentes para compartir una unica simulacion.
export const engine = new GameEngine();
export { GameEngine, GameEvents, GameState };
