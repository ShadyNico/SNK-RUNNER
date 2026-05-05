import { html, LitElement } from 'lit';
import { engine, GameEvents, GameState } from '../../services/game-engine.js';
import { inputHandler, InputEvents } from '../../services/input-handler.js';
import { appStyles } from './snk-app.styles.js';

export class SnkApp extends LitElement {
  static styles = appStyles;
  static properties = {
    screen: { state: true },
    finalScore: { state: true },
    gameOverReason: { state: true },
    audioBlocked: { state: true }
  };

  constructor() {
    super();
    this.screen = 'intro';
    this.finalScore = 0;
    this.gameOverReason = '';
    this.audioBlocked = false;
  }

  firstUpdated() { this.#playIntroMusic(); }

  connectedCallback() {
    super.connectedCallback();
    inputHandler.enable();
    inputHandler.addEventListener(InputEvents.JUMP, this.#jump);
    inputHandler.addEventListener(InputEvents.DASH, this.#dash);
    inputHandler.addEventListener(InputEvents.PAUSE, this.#pause);
    engine.addEventListener(GameEvents.GAME_OVER, this.#onGameOver);
    engine.addEventListener(GameEvents.STATE, this.#onState);
  }

  disconnectedCallback() {
    inputHandler.removeEventListener(InputEvents.JUMP, this.#jump);
    inputHandler.removeEventListener(InputEvents.DASH, this.#dash);
    inputHandler.removeEventListener(InputEvents.PAUSE, this.#pause);
    engine.removeEventListener(GameEvents.GAME_OVER, this.#onGameOver);
    engine.removeEventListener(GameEvents.STATE, this.#onState);
    inputHandler.disable();
    super.disconnectedCallback();
  }

  render() {
    return html`
      <audio id="bgm" src="/assets/audio/background-theme.mp3" loop preload="auto"></audio>
      ${this.#renderGame()}
      ${this.screen === 'intro' ? this.#renderIntro() : ''}
      ${this.screen === 'menu' ? this.#renderMenu() : ''}
      ${this.screen === 'paused' ? this.#renderPause() : ''}
      ${this.screen === 'game-over' ? this.#renderGameOver() : ''}
      ${this.screen === 'ranking' ? this.#renderRanking() : ''}
      ${this.screen === 'running' || this.screen === 'paused' ? this.#renderControls() : ''}
    `;
  }

  #renderIntro() {
    return html`
      <section class="intro">
        <video src="/assets/video/intro.mp4" autoplay muted playsinline @ended=${this.#finishIntro}></video>
        <div class="intro-title">${this.#renderTitleLetters()}</div>
        <div class="intro-actions">
          ${this.audioBlocked ? html`<button @click=${this.#playIntroMusic}>Activar audio</button>` : ''}
          <button @click=${this.#finishIntro}>Saltar intro</button>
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

  #renderMenu() {
    return html`
      <section class="overlay">
        <div class="menu">
          <h1 class="game-title">${this.#renderTitleLetters()}</h1>
          <p>Corre entre las murallas, administra el gas y no dejes que el titan cierre la distancia.</p>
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

  #renderGameOver() {
    const message = {
      gas_depleted: 'Gas agotado',
      titan_caught: 'Titan en contacto',
      no_lives: 'Sin vida'
    }[this.gameOverReason] || 'Mision fallida';
    return html`
      <section class="overlay">
        <div class="menu">
          <h2>${message}</h2>
          <p>Puntaje final: ${this.finalScore}</p>
          <snk-ranking final-score=${this.finalScore}></snk-ranking>
          <div class="actions">
            <button class="primary" @click=${this.#start}>Reintentar</button>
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
    return html`
      <button class="pause" @click=${this.#pause}>Pausa</button>
      <div class="touch"><button @click=${this.#jump}>Saltar</button><button @click=${this.#dash}>Dash</button></div>
    `;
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
    this.screen = 'running';
    this.finalScore = 0;
    this.#playMusic(0.38);
    engine.start();
  };

  #goMenu = () => {
    engine.stop();
    this.#pauseMusic(true);
    this.screen = 'menu';
  };

  #jump = () => { if (this.screen === 'running') engine.jump(); };

  #dash = () => { if (this.screen === 'running') engine.triggerDash(); };

  #pause = () => { if (this.screen === 'running' || this.screen === 'paused') engine.togglePause(); };

  #finishIntro = () => { this.screen = 'menu'; };

  #playIntroMusic = () => { this.#playMusic(0.16, true); };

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

  #onGameOver = ({ detail }) => {
    this.finalScore = detail.finalScore;
    this.gameOverReason = detail.reason;
    this.#pauseMusic();
    this.screen = 'game-over';
  };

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
}

if (!customElements.get('snk-app')) {
  customElements.define('snk-app', SnkApp);
}
