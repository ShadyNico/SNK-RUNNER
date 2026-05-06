import { html, LitElement } from 'lit';
import { engine, GameEvents, GameState } from '../../services/game-engine.js';
import { economyService } from '../../services/economy-service.js';
import { inputHandler, InputEvents } from '../../services/input-handler.js';
import { appStyles } from './snk-app.styles.js';

export class SnkApp extends LitElement {
  static styles = appStyles;

  static properties = {
    screen: { state: true },
    finalScore: { state: true },
    gameOverReason: { state: true },
    audioBlocked: { state: true },
    difficulty: { state: true },
    economy: { state: true },
    rewardCoins: { state: true },
    user: { state: true },
    authMode: { state: true },
    authError: { state: true },
    isLoading: { state: true }
  };

  constructor() {
    super();
    this.screen = 'intro';
    this.finalScore = 0;
    this.gameOverReason = '';
    this.audioBlocked = false;
    this.difficulty = 'soldado';
    this.economy = economyService.getState();
    this.rewardCoins = 0;
    this.user = economyService.getUser();
    this.authMode = 'login';
    this.authError = '';
    this.isLoading = false;
    this.runId = '';
  }

  firstUpdated() {
    this.#playIntroMusic();
    this.#restoreSession();
  }

  connectedCallback() {
    super.connectedCallback();
    inputHandler.enable();
    inputHandler.addEventListener(InputEvents.JUMP, this.#jump);
    inputHandler.addEventListener(InputEvents.DASH, this.#dash);
    inputHandler.addEventListener(InputEvents.PAUSE, this.#pause);
    engine.addEventListener(GameEvents.GAME_OVER, this.#onGameOver);
    engine.addEventListener(GameEvents.GAME_WIN, this.#onGameWin);
    engine.addEventListener(GameEvents.STATE, this.#onState);
  }

  disconnectedCallback() {
    inputHandler.removeEventListener(InputEvents.JUMP, this.#jump);
    inputHandler.removeEventListener(InputEvents.DASH, this.#dash);
    inputHandler.removeEventListener(InputEvents.PAUSE, this.#pause);
    engine.removeEventListener(GameEvents.GAME_OVER, this.#onGameOver);
    engine.removeEventListener(GameEvents.GAME_WIN, this.#onGameWin);
    engine.removeEventListener(GameEvents.STATE, this.#onState);
    inputHandler.disable();
    super.disconnectedCallback();
  }

  render() {
    return html`
      <audio id="bgm" src="/assets/audio/background-theme.mp3" loop preload="auto"></audio>
      ${this.#renderGame()}
      ${this.screen === 'intro' ? this.#renderIntro() : ''}
      ${this.screen === 'auth' ? this.#renderAuth() : ''}
      ${this.screen === 'menu' ? this.#renderMenu() : ''}
      ${this.screen === 'paused' ? this.#renderPause() : ''}
      ${this.screen === 'game-over' || this.screen === 'win' ? this.#renderResult() : ''}
      ${this.screen === 'ranking' ? this.#renderRanking() : ''}
      ${this.screen === 'running' || this.screen === 'paused' ? this.#renderControls() : ''}
    `;
  }

  #renderIntro() {
    return html`
      <section class="intro">
        <video src="/assets/video/intro.mp4" autoplay muted playsinline loop></video>
        <div class="intro-title">${this.#renderTitleLetters()}</div>
        <div class="intro-actions">
          ${this.audioBlocked ? html`<button @click=${this.#playIntroMusic}>Activar audio</button>` : ''}
          <button class="start-intro" @mouseenter=${this.#playHoverSound} @focus=${this.#playHoverSound} @click=${this.#startFromIntro}>Iniciar juego</button>
        </div>
      </section>
    `;
  }

  #renderGame() {
    return html`
      <div class="game">
        <snk-stage><snk-titan></snk-titan><snk-player></snk-player><snk-obstacles></snk-obstacles><snk-hud></snk-hud></snk-stage>
      </div>
    `;
  }

  #renderAuth() {
    const isRegister = this.authMode === 'register';
    return html`
      <section class="overlay">
        <div class="menu auth-menu">
          <h2>${isRegister ? 'Crear usuario' : 'Ingresar'}</h2>
          <form class="auth-form" @submit=${this.#submitAuth}>
            <label>
              Usuario
              <input name="username" autocomplete="username" maxlength="32" required pattern="[a-zA-Z0-9_]{3,32}" />
            </label>
            <label>
              Contrasena
              <input name="password" type="password" autocomplete=${isRegister ? 'new-password' : 'current-password'} minlength="8" maxlength="72" required />
            </label>
            ${this.authError ? html`<p class="auth-error">${this.authError}</p>` : ''}
            <div class="actions">
              <button class="primary" type="submit" ?disabled=${this.isLoading}>${isRegister ? 'Registrarse' : 'Entrar'}</button>
              <button type="button" @click=${() => this.#setAuthMode(isRegister ? 'login' : 'register')}>
                ${isRegister ? 'Ya tengo usuario' : 'Crear usuario'}
              </button>
            </div>
          </form>
        </div>
      </section>
    `;
  }

  #renderMenu() {
    return html`
      <section class="overlay">
        <div class="menu">
          <h1 class="game-title">${this.#renderTitleLetters()}</h1>
          <p>Corre hasta la meta, administra el gas y no dejes que el titan cierre la distancia.</p>
          <div class="session-banner"><span>Usuario</span><strong>${this.user?.username}</strong><button @click=${this.#logout}>Salir</button></div>
          <div class="coin-banner"><span>Tus coins</span><strong>${this.economy.coins}</strong></div>
          <div class="difficulty" role="group" aria-label="Dificultad">
            ${this.#renderDifficultyButton('cadete', 'Cadete')}
            ${this.#renderDifficultyButton('soldado', 'Soldado')}
            ${this.#renderDifficultyButton('veterano', 'Veterano')}
          </div>
          <snk-shop .state=${this.economy} @snk:economy-change=${this.#syncEconomy}></snk-shop>
          <div class="actions">
            <button class="primary" @click=${this.#start}>Iniciar</button>
            <button @click=${() => { this.screen = 'ranking'; }}>Ranking</button>
          </div>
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
    return html`
      <section class="overlay">
        <div class="menu">
          <h2>${message}</h2>
          <p>${isWin ? 'Ganaste la carrera' : 'Puntaje final'}: ${this.finalScore}</p>
          <div class="coin-banner reward"><span>Recompensa</span><strong>+${this.rewardCoins}</strong></div>
          <div class="coin-banner"><span>Total coins</span><strong>${this.economy.coins}</strong></div>
          <snk-ranking></snk-ranking>
          <snk-shop .state=${this.economy} @snk:economy-change=${this.#syncEconomy}></snk-shop>
          <div class="actions">
            <button class="primary" @click=${this.#start}>${isWin ? 'Jugar otra vez' : 'Reintentar'}</button>
            <button @click=${this.#goMenu}>Menu</button>
          </div>
        </div>
      </section>
    `;
  }

  #renderRanking() {
    return html`
      <section class="overlay">
        <div class="menu">
          <h2>Ranking</h2>
          <snk-ranking></snk-ranking>
          <div class="actions">
            <button @click=${this.#goMenu}>Menu</button>
          </div>
        </div>
      </section>
    `;
  }

  #renderControls() {
    return html`<button class="pause" @click=${this.#pause}>Pausa</button><div class="touch"><button @click=${this.#jump}>Saltar</button><button @click=${this.#dash}>Dash</button></div>`;
  }

  #renderDifficultyButton(value, label) {
    return html`<button class=${this.difficulty === value ? 'selected' : ''} @click=${() => { this.difficulty = value; }}>${label}</button>`;
  }

  #renderTitleLetters() {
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
    if (!this.user) {
      this.screen = 'auth';
      return;
    }
    this.screen = 'running';
    this.finalScore = 0;
    this.rewardCoins = 0;
    this.runId = crypto.randomUUID();
    this.#playMusic(0.38);
    engine.start(this.difficulty, this.#skillModifiers());
  };

  #goMenu = () => {
    engine.stop();
    this.#pauseMusic(true);
    this.screen = this.user ? 'menu' : 'auth';
  };

  #jump = () => { if (this.screen === 'running') engine.jump(); };
  #dash = () => { if (this.screen === 'running') engine.triggerDash(); };
  #pause = () => { if (this.screen === 'running' || this.screen === 'paused') engine.togglePause(); };
  #finishIntro = () => { this.screen = this.user ? 'menu' : 'auth'; };
  #playIntroMusic = () => { this.#playMusic(0.16, true); };
  #playHoverSound = () => { this.#playUiSound('hover'); };
  #startFromIntro = () => {
    this.#playUiSound('start');
    this.#finishIntro();
  };

  #playMusic(volume = 0.38, markBlocked = false) {
    const audio = this.renderRoot.querySelector('#bgm');
    if (!audio) return;
    audio.volume = volume;
    audio.play()
      .then(() => { this.audioBlocked = false; })
      .catch(() => { if (markBlocked) this.audioBlocked = true; });
  }

  #pauseMusic(reset = false) {
    const audio = this.renderRoot.querySelector('#bgm');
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

  #onGameOver = ({ detail }) => { this.#finishRun('game-over', detail.finalScore, detail.reason); };

  #onGameWin = ({ detail }) => { this.#finishRun('win', detail.finalScore); };

  async #finishRun(screen, score, reason = '') {
    let reward = { awarded: 0, state: this.economy };
    try {
      reward = await economyService.awardRun({ runId: this.runId, score, difficulty: this.difficulty, won: screen === 'win' });
    } catch (error) {
      this.authError = error.message;
    }
    this.finalScore = score;
    this.gameOverReason = reason;
    this.rewardCoins = reward.awarded;
    this.economy = reward.state;
    this.#pauseMusic();
    this.screen = screen;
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
      const session = await economyService.loadSession();
      this.#applySession(session);
    } catch {
      this.user = null;
      this.economy = economyService.getState();
    }
  }

  async #submitAuth(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    this.isLoading = true;
    this.authError = '';
    try {
      const credentials = {
        username: data.get('username'),
        password: data.get('password')
      };
      const session = this.authMode === 'register'
        ? await economyService.register(credentials)
        : await economyService.login(credentials);
      this.#applySession(session);
      form.reset();
      this.screen = 'menu';
    } catch (error) {
      this.authError = error.message;
    } finally {
      this.isLoading = false;
    }
  }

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
    this.user = session.user;
    this.economy = session.economy;
  }
}

if (!customElements.get('snk-app')) {
  customElements.define('snk-app', SnkApp);
}
