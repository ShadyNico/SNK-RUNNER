// TEMARIO 1.2.3 ES MODULES: este archivo importa funciones/clases desde modulos ES.
// Como lo hace: Vite carga estas dependencias con `import`, separando UI, motor y servicios.
import { html, LitElement } from 'lit';
import { engine, GameEvents, GameState } from '../../services/game-engine.js';
import { economyService } from '../../services/economy-service.js';
import { inputHandler, InputEvents } from '../../services/input-handler.js';
import { rankingService } from '../../services/ranking-service.js';
import './arcade-auth-screens.js';
import './arcade-game-over.js';
import { processHighScores } from './arcade-ranking-screen.js';
import './arcade-victory-screen.js';
import { appStyles } from './snk-app.styles.js';

/**
 * Componente raiz de la aplicacion. Orquesta pantallas, musica, autenticacion,
 * economia, controles y eventos del GameEngine. Es un Custom Element autonomo
 * que se monta como <snk-app> desde el HTML principal.
 */
// TEMARIO 1.3.1 ESTRUCTURA Y ELEMENTOS AUTONOMO: la app principal extiende LitElement.
// Como lo hace: encapsula estado, estilos, render() y comportamiento en una clase reutilizable.
export class SnkApp extends LitElement {
  // TEMARIO 1.2.2 SHADOW DOM: Lit aplica estos estilos dentro del Shadow Root del componente.
  // Como lo hace: `static styles` evita que el CSS del lobby afecte otros elementos externos.
  // Estilos encapsulados por Shadow DOM mediante Lit.
  static styles = appStyles;

  // TEMARIO 1.3.2 DATA BINDING y 1.3.6 PERSONALIZACION:
  // Como lo hace: estas propiedades reactivas controlan pantallas, datos de hijos
  // y valores interpolados en templates.
  // Propiedades de estado internas. `state: true` indica que no son API publica,
  // pero cualquier asignacion dispara re-render del componente.
  static properties = {
    screen: { state: true },
    finalScore: { state: true },
    gameOverReason: { state: true },
    difficulty: { state: true },
    economy: { state: true },
    rewardCoins: { state: true },
    user: { state: true },
    authMode: { state: true },
    authError: { state: true },
    isLoading: { state: true },
    victoryVideoBlocked: { state: true },
    currentRunData: { state: true },
    topPlayersData: { state: true }
  };

  constructor() {
    super();
    // Pantalla inicial y valores base antes de consultar sesion o arrancar motor.
    this.screen = 'intro';
    this.finalScore = 0;
    this.gameOverReason = '';
    this.difficulty = 'soldado';
    this.economy = economyService.getState();
    this.rewardCoins = 0;
    this.user = economyService.getUser();
    this.authMode = 'login';
    this.authError = '';
    this.isLoading = false;
    this.victoryVideoBlocked = false;
    this.currentRunData = null;
    this.topPlayersData = [];
    this.runId = '';
    this.victoryTimer = 0;
    this.startTransitionTimer = 0;
    this.victoryAudioContext = null;
    this.victoryAudioStop = null;
    this.finishRunPromise = Promise.resolve();
  }

  firstUpdated() {
    // TEMARIO 1.3.5 COMPORTAMIENTOS WEB COMPONENTS:
    // Como lo hace: firstUpdated se ejecuta despues del primer render del Shadow DOM.
    // firstUpdated corre una sola vez despues del primer render: aqui ya existen
    // los <audio> del template y se puede intentar reproducir/restaurar sesion.
    this.#playMenuMusic();
    this.#restoreSession();
  }

  connectedCallback() {
    super.connectedCallback();
    // TEMARIO 1.3.5 COMPORTAMIENTOS WEB COMPONENTS:
    // Como lo hace: connectedCallback conecta listeners cuando <snk-app> entra al DOM.
    // Al conectarse al DOM, el componente conecta input global y eventos del motor.
    inputHandler.enable();
    inputHandler.addEventListener(InputEvents.JUMP, this.#jump);
    inputHandler.addEventListener(InputEvents.DASH, this.#dash);
    inputHandler.addEventListener(InputEvents.PAUSE, this.#pause);
    // TEMARIO 1.3.3 EVENTOS Y LISTENERS PRACT-EXP:
    // Como lo hace: escucha eventos personalizados del GameEngine para reaccionar a game over,
    // victoria, cambios de estado y recoleccion de monedas.
    engine.addEventListener(GameEvents.GAME_OVER, this.#onGameOver);
    engine.addEventListener(GameEvents.GAME_WIN, this.#onGameWin);
    engine.addEventListener(GameEvents.STATE, this.#onState);
    engine.addEventListener(GameEvents.COIN, this.#onCoinCollected);
    window.addEventListener('keydown', this.#onVictoryKeyDown);
    window.addEventListener('pointerdown', this.#unlockMenuMusic, { capture: true });
    window.addEventListener('keydown', this.#unlockMenuMusic, { capture: true });
    window.addEventListener('touchstart', this.#unlockMenuMusic, { capture: true, passive: true });
  }

  disconnectedCallback() {
    // TEMARIO 1.3.5 COMPORTAMIENTOS WEB COMPONENTS:
    // Como lo hace: disconnectedCallback limpia listeners y timers al desmontar el componente.
    // Limpieza simetrica del ciclo de vida: evita listeners duplicados al desmontar.
    inputHandler.removeEventListener(InputEvents.JUMP, this.#jump);
    inputHandler.removeEventListener(InputEvents.DASH, this.#dash);
    inputHandler.removeEventListener(InputEvents.PAUSE, this.#pause);
    engine.removeEventListener(GameEvents.GAME_OVER, this.#onGameOver);
    engine.removeEventListener(GameEvents.GAME_WIN, this.#onGameWin);
    engine.removeEventListener(GameEvents.STATE, this.#onState);
    engine.removeEventListener(GameEvents.COIN, this.#onCoinCollected);
    window.removeEventListener('keydown', this.#onVictoryKeyDown);
    window.removeEventListener('pointerdown', this.#unlockMenuMusic, { capture: true });
    window.removeEventListener('keydown', this.#unlockMenuMusic, { capture: true });
    window.removeEventListener('touchstart', this.#unlockMenuMusic, { capture: true });
    this.#clearVictoryTimer();
    this.#clearStartTransitionTimer();
    inputHandler.disable();
    super.disconnectedCallback();
  }

  render() {
    // TEMARIO 1.2.4 HTML TEMPLATES:
    // Como lo hace: usa `html` de Lit para declarar DOM con expresiones ${...}.
    // Render declarativo: Lit decide que partes actualizar cuando cambian propiedades.
    // Las ramas condicionales mantienen una unica fuente de verdad: this.screen.
    return html`
      <audio id="menu-bgm" src="/assets/audio/background-theme.mp3" loop preload="auto" autoplay></audio>
      <audio id="game-bgm" src="/assets/audio/gameplay-theme.mp3" loop preload="auto"></audio>
      ${this.#renderGame()}
      ${this.screen === 'intro' ? this.#renderIntro() : ''}
      ${this.screen === 'auth' ? this.#renderAuth() : ''}
      ${this.screen === 'menu' ? this.#renderMenu() : ''}
      ${this.screen === 'start-transition' ? this.#renderStartTransition() : ''}
      ${this.screen === 'paused' ? this.#renderPause() : ''}
      ${this.screen === 'victory-intro' ? this.#renderVictoryIntro() : ''}
      ${this.screen === 'victory-video' ? this.#renderVictoryVideo() : ''}
      ${this.screen === 'victory-outro' ? this.#renderVictoryOutro() : ''}
      ${this.screen === 'game-over' || this.screen === 'win' ? this.#renderResult() : ''}
      ${this.screen === 'ranking' ? this.#renderRanking() : ''}
      ${this.screen === 'running' || this.screen === 'paused' ? this.#renderControls() : ''}
    `;
  }

  #renderStartTransition() {
    return html`<section class="start-transition-screen" aria-label="Iniciando carrera"></section>`;
  }

  #renderIntro() {
    return html`
      <section class="intro" aria-label="Pantalla inicial">
        <div class="intro-media" aria-hidden="true">
          <video src="/assets/video/intro.mp4" autoplay muted playsinline loop></video>
        </div>
        <div class="intro-content">
          <div class="intro-title" aria-label="SNK Ultimo Bastion">${this.#renderTitleLetters()}</div>
          <div class="intro-actions">
            <button class="start-intro" type="button" @mouseenter=${this.#playHoverSound} @focus=${this.#playHoverSound} @click=${this.#startFromIntro}>Iniciar juego</button>
          </div>
        </div>
      </section>
    `;
  }

  #renderGame() {
    // TEMARIO 1.1.3 HTML ELEMENTS PRACT-EXP:
    // Como lo hace: el juego se compone con etiquetas personalizadas reales.
    // Composicion de Web Components del juego dentro del stage.
    return html`
      <div class="game">
        <snk-stage><snk-titan></snk-titan><snk-player></snk-player><snk-obstacles></snk-obstacles><snk-hud></snk-hud></snk-stage>
      </div>
    `;
  }

  #renderAuth() {
    const isRegister = this.authMode === 'register';
    // TEMARIO 1.3.2 DATA BINDING y 1.3.3 EVENTOS:
    // Como lo hace: pasa `.error`/`.isLoading` y escucha CustomEvents de login/registro.
    // Data binding hacia pantallas hijas y CustomEvents para submit/cambio de vista.
    return html`
      ${isRegister
        ? html`
          <arcade-register-screen
            .error=${this.authError}
            .isLoading=${this.isLoading}
            @register-attempt=${this.#submitAuth}
            @switch-view=${this.#switchAuthView}
          ></arcade-register-screen>
        `
        : html`
          <arcade-login-screen
            .error=${this.authError}
            .isLoading=${this.isLoading}
            @login-attempt=${this.#submitAuth}
            @switch-view=${this.#switchAuthView}
          ></arcade-login-screen>
        `}
    `;
  }

  #renderMenu() {
    // Lobby principal: muestra estado de usuario, coins, dificultad y tienda.
    return html`
      <section class="overlay lobby-overlay" aria-label="Lobby de juego">
        <div class="menu lobby-shell">
          <header class="lobby-block lobby-header">
            <h1 class="game-title">${this.#renderTitleLetters()}</h1>
            <p class="lobby-intro">Corre hasta la meta, administra el gas y no dejes que el titan cierre la distancia.</p>
          </header>

          <section class="lobby-block lobby-dashboard" aria-label="Panel de estado">
            <div class="dashboard-panel session-banner">
              <span class="dashboard-label">Usuario</span>
              <div class="session-content">
                <strong class="session-name">${this.user?.username}</strong>
                <button class="mini-button session-logout" type="button" @click=${this.#logout}>Salir</button>
              </div>
            </div>

            <div class="dashboard-panel coin-banner">
              <span class="dashboard-label">Coins</span>
              <!-- TEMARIO 1.3.2 DATA BINDING: Lit actualiza este valor cuando cambia this.economy.coins. -->
              <!-- Binding reactivo: cambia cuando economyService actualiza el estado. -->
              <strong>${this.economy.coins}</strong>
            </div>

            <div class="dashboard-panel difficulty-panel">
              <span class="dashboard-label">Dificultad</span>
              <div class="difficulty" role="group" aria-label="Dificultad">
                ${this.#renderDifficultyButton('cadete', 'Cadete')}
                ${this.#renderDifficultyButton('soldado', 'Soldado')}
                ${this.#renderDifficultyButton('veterano', 'Veterano')}
              </div>
            </div>
          </section>

          <section class="lobby-block lobby-shop" aria-label="Tienda y mejoras">
            <div class="block-heading">
              <span>Tienda / mejoras</span>
              <small>Activas por carrera</small>
            </div>
            <snk-shop .state=${this.economy} @snk:economy-change=${this.#syncEconomy}></snk-shop>
          </section>

          <footer class="lobby-block actions lobby-actions">
            <!-- TEMARIO 1.3.3 EVENTOS Y LISTENERS: @click enlaza la accion al metodo privado #start. -->
            <button class="primary lobby-start" type="button" @click=${this.#start}>Iniciar</button>
            <!-- Listener Lit: actualiza pantalla sin manipular DOM imperativamente. -->
            <button class="lobby-ranking" type="button" @click=${() => { this.screen = 'ranking'; }}>Ranking</button>
          </footer>
        </div>
      </section>
    `;
  }

  #renderPause() {
    return html`
      <section class="overlay">
        <div class="menu">
          <h2>Pausa</h2>
          <div class="actions">
            <button class="primary" @click=${() => engine.resume()}>Continuar</button>
            <button @click=${this.#goMenu}>Menu</button>
          </div>
        </div>
      </section>
    `;
  }

  #renderResult() {
    const isWin = this.screen === 'win';
    const message = isWin ? 'Meta alcanzada' : ({
      gas_depleted: 'Gas agotado',
      titan_caught: 'Titan en contacto',
      no_lives: 'Sin vida'
    }[this.gameOverReason] || 'Mision fallida');

    if (!isWin) {
      // La pantalla de derrota recibe datos finales como propiedades y devuelve eventos de navegacion.
      return html`
        <arcade-game-over
          .distance=${this.finalScore}
          .coins=${this.rewardCoins}
          .reason=${message}
          @view-ranking=${this.#showRanking}
        ></arcade-game-over>
      `;
    }

    return html`
      <section class="overlay result-overlay">
        <!-- TEMARIO 1.3.6 PERSONALIZAR WEB COMPONENTS: el padre configura la pantalla con propiedades. -->
        <!-- currentRunData mantiene el contrato de ranking: score, coins de la carrera y dificultad. -->
        <arcade-victory-screen
          .currentRunData=${this.currentRunData || {
            playerName: this.user?.username,
            score: this.finalScore,
            distance: this.finalScore,
            coins: this.rewardCoins,
            coinsCollected: this.rewardCoins,
            difficulty: this.difficulty,
            runId: this.runId
          }}
          .topPlayersData=${this.topPlayersData}
          @play-again=${this.#start}
          @back-menu=${this.#goMenu}
        ></arcade-victory-screen>
      </section>
    `;
  }

  #renderVictoryIntro() {
    return html`
      <section class="victory-sequence victory-intro-screen" aria-label="Victoria">
        <div class="victory-word">
          ${[...'VICTORY'].map((char, index) => html`<span style="--i:${index}">${char}</span>`)}
        </div>
      </section>
    `;
  }

  #renderVictoryVideo() {
    // Video final con CustomEvent nativo @ended y skip con Enter gestionado globalmente.
    return html`
      <section class="victory-sequence victory-video-screen" aria-label="Final de victoria">
        <video
          id="finish-video"
          class="victory-video"
          src="/assets/video/finish-meta.mp4"
          autoplay
          muted
          playsinline
          preload="auto"
          @ended=${this.#completeVictoryVideo}
          @error=${this.#completeVictoryVideo}
          @click=${this.#activateVictorySound}
        ></video>
        <div class="skip-hint"><kbd>Enter</kbd><span>Saltar video</span></div>
      </section>
    `;
  }

  #renderVictoryOutro() {
    return html`<section class="victory-sequence victory-outro-screen" aria-label="Fin de victoria"></section>`;
  }

  #renderRanking() {
    // TEMARIO 1.3.6 PERSONALIZAR WEB COMPONENTS:
    // Como lo hace: `.currentPlayer` cambia el resaltado visual dentro de <arcade-ranking-screen>.
    // currentPlayer permite resaltar al usuario logueado en la tabla de high scores.
    return html`
      <section class="overlay">
        <arcade-ranking-screen
          .currentPlayer=${this.user?.username || ''}
          @back-menu=${this.#goMenu}
        ></arcade-ranking-screen>
      </section>
    `;
  }

  #renderControls() {
    return html`<button class="pause" @click=${this.#pause}>Pausa</button><div class="touch"><button @click=${this.#jump}>Saltar</button><button @click=${this.#dash}>Dash</button></div>`;
  }

  #renderDifficultyButton(value, label) {
    // Boton parametrizado: el atributo class depende de la propiedad reactiva difficulty.
    return html`<button class=${this.difficulty === value ? 'selected' : ''} @click=${() => { this.difficulty = value; }}>${label}</button>`;
  }

  #renderTitleLetters() {
    // Construye letras separadas para animacion pixel-art sin usar imagenes.
    const lines = ['SNK', 'ULTIMO BASTION'];
    let index = 0;
    return html`
      ${lines.map((line) => html`
        <span class="title-line">
          ${[...line].map((char) => html`<span class=${char === ' ' ? 'title-gap' : 'title-letter'} style="--i:${index++}">${char}</span>`)}
        </span>
      `)}
    `;
  }

  #start = () => {
    // Si no hay usuario, el flujo se redirige a autenticacion antes de iniciar gameplay.
    if (!this.user) {
      this.screen = 'auth';
      return;
    }
    if (this.screen === 'start-transition') return;
    this.#clearStartTransitionTimer();
    this.#resetVictorySequence();
    this.finalScore = 0;
    this.rewardCoins = 0;
    this.currentRunData = null;
    this.topPlayersData = [];
    this.runId = crypto.randomUUID();
    this.#primeVictoryAudio();
    // Transicion de audio/pantalla: menu -> fade negro -> gameplay.
    this.#pauseMenuMusic(true);
    this.#pauseMusic(true);
    this.screen = 'start-transition';
    this.startTransitionTimer = window.setTimeout(() => {
      this.startTransitionTimer = 0;
      this.screen = 'running';
      this.#playGameplayMusic();
      // Se entrega al motor dificultad y modificadores comprados en tienda.
      engine.start(this.difficulty, this.#skillModifiers());
    }, 720);
  };

  #goMenu = () => {
    // Salida segura al menu: detiene motor, timers y audio de gameplay.
    engine.stop();
    this.#clearStartTransitionTimer();
    this.#resetVictorySequence();
    this.#pauseMusic(true);
    this.screen = this.user ? 'menu' : 'auth';
    this.#playMenuMusic();
  };

  #showRanking = () => {
    this.screen = 'ranking';
    this.#playMenuMusic();
  };

  #jump = () => {
    // engine.jump() devuelve booleano para reproducir sonido solo si el salto fue valido.
    if (this.screen === 'running' && engine.jump()) this.#playJumpSound();
  };

  #dash = () => {
    // Dash tambien depende del motor: no suena si no hay gas suficiente.
    if (this.screen === 'running' && engine.triggerDash()) this.#playDashSound();
  };
  #pause = () => { if (this.screen === 'running' || this.screen === 'paused') engine.togglePause(); };
  #finishIntro = () => { this.screen = this.user ? 'menu' : 'auth'; };
  #playMenuMusic = () => {
    this.#pauseMusic(true);
    this.#playAudio('menu-bgm', 0.16);
  };
  #playGameplayMusic = () => {
    this.#pauseMenuMusic(true);
    this.#playMusic(0.38);
  };
  #unlockMenuMusic = () => {
    if (!['intro', 'auth', 'menu', 'game-over', 'win', 'ranking'].includes(this.screen)) return;
    this.#playMenuMusic();
  };
  #playHoverSound = () => { this.#playUiSound('hover'); };
  #startFromIntro = () => {
    this.#playUiSound('start');
    this.#finishIntro();
    this.#playMenuMusic();
  };

  #playMusic(volume = 0.38) {
    this.#playAudio('game-bgm', volume);
  }

  #playAudio(id, volume) {
    const audio = this.renderRoot.querySelector(`#${id}`);
    if (!audio) return;
    audio.volume = volume;
    audio.play()
      .catch(() => {});
  }

  #pauseMusic(reset = false) {
    this.#pauseAudio('game-bgm', reset);
  }

  #pauseMenuMusic(reset = false) {
    this.#pauseAudio('menu-bgm', reset);
  }

  #pauseAudio(id, reset = false) {
    const audio = this.renderRoot.querySelector(`#${id}`);
    if (!audio) return;
    audio.pause();
    if (reset) audio.currentTime = 0;
  }

  #playUiSound(type) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const now = ctx.currentTime;
    osc.type = 'square';
    osc.frequency.setValueAtTime(type === 'start' ? 180 : 520, now);
    osc.frequency.exponentialRampToValueAtTime(type === 'start' ? 900 : 720, now + 0.14);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.12, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.19);
    osc.onended = () => ctx.close();
  }

  #playJumpSound() {
    const ctx = this.#createAudioContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const now = ctx.currentTime;
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.11);
    osc.frequency.exponentialRampToValueAtTime(430, now + 0.18);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.18, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.24);
    osc.onended = () => ctx.close();
  }

  #playDashSound() {
    const ctx = this.#createAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    const noise = ctx.createBufferSource();
    const noiseGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.22), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.18);
    oscGain.gain.setValueAtTime(0.001, now);
    oscGain.gain.exponentialRampToValueAtTime(0.13, now + 0.012);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1800, now);
    filter.frequency.exponentialRampToValueAtTime(520, now + 0.2);
    filter.Q.setValueAtTime(8, now);
    noise.buffer = buffer;
    noiseGain.gain.setValueAtTime(0.001, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.14, now + 0.01);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(oscGain).connect(ctx.destination);
    noise.connect(filter).connect(noiseGain).connect(ctx.destination);
    osc.start(now);
    noise.start(now);
    osc.stop(now + 0.22);
    noise.stop(now + 0.22);
    osc.onended = () => ctx.close();
  }

  #onCoinCollected = () => {
    this.#playCoinSound();
  };

  #playCoinSound() {
    const ctx = this.#createAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.setValueAtTime(1320, now + 0.045);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.11, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
    osc.onended = () => ctx.close();
  }

  #createAudioContext() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    return AudioContext ? new AudioContext() : null;
  }

  #onGameOver = ({ detail }) => { this.#finishRun('game-over', detail); };

  #onGameWin = ({ detail }) => { this.#finishRun('win', detail); };

  async #finishRun(screen, result) {
    // Normaliza datos finales del motor; acepta contratos antiguos y nuevos.
    const score = Math.floor(Number(result?.finalScore ?? result) || 0);
    const collectedCoins = Math.max(0, Math.floor(Number(
      result?.monedasRecolectadas ?? result?.coinsCollected ?? result?.coins ?? 0
    ) || 0));
    const reason = result?.reason || '';
    this.finalScore = score;
    this.gameOverReason = reason;
    this.rewardCoins = collectedCoins;
    this.#pauseMusic(true);
    if (screen === 'win') this.#startVictorySequence();
    let reward = { awarded: collectedCoins, state: this.economy };
    // La promesa serializa guardado/economia antes de mostrar ranking de victoria.
    this.finishRunPromise = (async () => {
      reward = await economyService.awardRun({
        runId: this.runId,
        score,
        difficulty: this.difficulty,
        won: screen === 'win',
        coinsCollected: collectedCoins,
        monedasRecolectadas: collectedCoins
      });
      const runCoins = Number(reward.awarded ?? collectedCoins) || 0;
      this.rewardCoins = runCoins;
      this.economy = reward.state;
      if (screen === 'win') {
        // En victoria se carga el Top 3 despues de guardar la carrera actual.
        await this.#loadVictoryRanking({
          playerName: this.user?.username,
          userId: this.user?.id,
          score,
          distance: score,
          // Punto critico del ranking: estas coins deben venir de monedasRecolectadasEnEstaPartida
          // o del premio real de esta carrera. No pases una constante ni this.economy.coins,
          // porque el ranking guarda coins del run, no el total acumulado de la cuenta.
          coins: runCoins,
          coinsCollected: runCoins,
          monedasRecolectadas: runCoins,
          difficulty: this.difficulty,
          runId: this.runId
        });
      }
    })().catch((error) => {
      this.authError = error.message;
    });
    await this.finishRunPromise;
    if (screen !== 'win') {
      this.screen = screen;
      this.#playMenuMusic();
    }
  }

  #startVictorySequence() {
    this.#clearVictoryTimer();
    this.#stopVictoryVideo();
    this.victoryVideoBlocked = false;
    this.screen = 'victory-intro';
    this.victoryTimer = window.setTimeout(() => {
      this.screen = 'victory-video';
      this.updateComplete.then(() => this.#playVictoryVideo());
    }, 2600);
  }

  #playVictoryVideo = () => {
    const video = this.renderRoot.querySelector('#finish-video');
    if (!video) return;
    video.muted = true;
    video.volume = 0;
    video.play()
      .then(() => { this.#startVictorySoundtrack(); })
      .catch(() => { this.victoryVideoBlocked = true; });
  };

  #activateVictorySound = () => {
    this.#playVictoryVideo();
    this.#startVictorySoundtrack();
  };

  #completeVictoryVideo = () => {
    if (this.screen !== 'victory-video') return;
    this.#clearVictoryTimer();
    this.#stopVictorySoundtrack();
    this.#stopVictoryVideo();
    this.screen = 'victory-outro';
    this.victoryTimer = window.setTimeout(async () => {
      await this.finishRunPromise;
      this.screen = 'win';
      this.#playMenuMusic();
    }, 850);
  };

  #onVictoryKeyDown = (event) => {
    if (this.screen !== 'victory-video' || event.key.toLowerCase() !== 'enter') return;
    event.preventDefault();
    this.#completeVictoryVideo();
  };

  #stopVictoryVideo() {
    const video = this.renderRoot.querySelector('#finish-video');
    if (!video) return;
    video.pause();
    video.currentTime = 0;
  }

  #resetVictorySequence() {
    this.#clearVictoryTimer();
    this.#stopVictorySoundtrack();
    this.#stopVictoryVideo();
    this.victoryVideoBlocked = false;
  }

  #clearVictoryTimer() {
    if (!this.victoryTimer) return;
    window.clearTimeout(this.victoryTimer);
    this.victoryTimer = 0;
  }

  #clearStartTransitionTimer() {
    if (!this.startTransitionTimer) return;
    window.clearTimeout(this.startTransitionTimer);
    this.startTransitionTimer = 0;
  }

  #primeVictoryAudio() {
    const ctx = this.#getVictoryAudioContext();
    if (ctx?.state === 'suspended') ctx.resume().catch(() => {});
  }

  async #startVictorySoundtrack() {
    const ctx = this.#getVictoryAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') await ctx.resume().catch(() => {});
    if (ctx.state !== 'running') {
      this.victoryVideoBlocked = true;
      return;
    }
    this.#stopVictorySoundtrack();
    const now = ctx.currentTime;
    const master = ctx.createGain();
    const lead = ctx.createOscillator();
    const leadGain = ctx.createGain();
    const bass = ctx.createOscillator();
    const bassGain = ctx.createGain();
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 659.25];
    const bassNotes = [130.81, 164.81, 196, 164.81];
    master.gain.setValueAtTime(0.001, now);
    master.gain.exponentialRampToValueAtTime(0.16, now + 0.08);
    lead.type = 'square';
    bass.type = 'triangle';
    leadGain.gain.setValueAtTime(0.045, now);
    bassGain.gain.setValueAtTime(0.08, now);
    for (let i = 0; i < 140; i += 1) {
      lead.frequency.setValueAtTime(notes[i % notes.length], now + i * 0.14);
      if (i % 4 === 0) bass.frequency.setValueAtTime(bassNotes[(i / 4) % bassNotes.length], now + i * 0.14);
    }
    lead.connect(leadGain).connect(master);
    bass.connect(bassGain).connect(master);
    master.connect(ctx.destination);
    lead.start(now);
    bass.start(now);
    this.victoryAudioStop = () => {
      const stopAt = ctx.currentTime + 0.03;
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setValueAtTime(Math.max(0.001, master.gain.value), ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(0.001, stopAt);
      lead.stop(stopAt);
      bass.stop(stopAt);
      window.setTimeout(() => master.disconnect(), 80);
    };
    this.victoryVideoBlocked = false;
  }

  #stopVictorySoundtrack() {
    if (!this.victoryAudioStop) return;
    this.victoryAudioStop();
    this.victoryAudioStop = null;
  }

  #getVictoryAudioContext() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    if (!this.victoryAudioContext || this.victoryAudioContext.state === 'closed') {
      this.victoryAudioContext = new AudioContext();
    }
    return this.victoryAudioContext;
  }

  async #loadVictoryRanking(currentRunData) {
    try {
      // Consulta backend y reutiliza el mismo normalizador del ranking global.
      const rawRankings = await rankingService.fetchRankings(50);
      this.topPlayersData = processHighScores(rawRankings, 3);
      this.currentRunData = {
        ...currentRunData,
        isPersonalRecord: this.#isPersonalRecord(rawRankings, currentRunData)
      };
    } catch {
      this.topPlayersData = [];
      this.currentRunData = {
        ...currentRunData,
        isPersonalRecord: false
      };
    }
  }

  #isPersonalRecord(rawRankings, currentRunData) {
    // Compara la carrera actual contra carreras anteriores del mismo usuario.
    const currentPlayer = String(currentRunData.playerName || '').trim().toLowerCase();
    const currentRunId = String(currentRunData.runId || '');
    const previousBest = (Array.isArray(rawRankings) ? rawRankings : [])
      .filter((item) => String(item.playerName || '').trim().toLowerCase() === currentPlayer)
      .filter((item) => String(item.runId || '') !== currentRunId)
      .reduce((best, item) => Math.max(best, Number(item.score ?? item.distance) || 0), 0);

    return Number(currentRunData.score) > previousBest;
  }

  #syncEconomy = ({ detail }) => { this.economy = detail; };

  #skillModifiers() {
    return { ...economyService.getModifiers(), activeSkills: this.economy.owned };
  }

  #onState = ({ detail }) => {
    if (detail.state === GameState.PAUSED) {
      this.#pauseMusic();
      this.screen = 'paused';
    }
    if (detail.state === GameState.RUNNING) {
      this.#playMusic(0.38);
      this.screen = 'running';
    }
  };

  async #restoreSession() {
    try {
      // Carga sesion persistida desde backend/local service para entrar directo al menu.
      const session = await economyService.loadSession();
      this.#applySession(session);
    } catch {
      this.user = null;
      this.economy = economyService.getState();
    }
  }

  async #submitAuth(event) {
    event.preventDefault();
    // El detalle del CustomEvent viene de arcade-login/register-screen.
    this.isLoading = true;
    this.authError = '';
    try {
      const credentials = event.detail;
      const session = this.authMode === 'register'
        ? await economyService.register(credentials)
        : await economyService.login(credentials);
      this.#applySession(session);
      this.screen = 'menu';
      this.#playMenuMusic();
    } catch (error) {
      this.authError = error.message;
    } finally {
      this.isLoading = false;
    }
  }

  #switchAuthView = ({ detail }) => {
    this.#setAuthMode(detail.mode);
  };

  #setAuthMode(mode) {
    this.authMode = mode;
    this.authError = '';
  }

  async #logout() {
    await economyService.logout();
    this.user = null;
    this.economy = economyService.getState();
    this.screen = 'auth';
  }

  #applySession(session) {
    // Estado minimo compartido por lobby, tienda y ranking.
    this.user = session.user;
    this.economy = session.economy;
  }
}

if (!customElements.get('snk-app')) {
  // TEMARIO 1.2.1 CUSTOM ELEMENTS:
  // Como lo hace: registra la clase SnkApp para habilitar la etiqueta <snk-app>.
  // Registro del Custom Element autonomo principal.
  customElements.define('snk-app', SnkApp);
}
