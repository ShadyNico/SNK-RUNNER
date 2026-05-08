import { LitElement, css, html } from 'lit';
import { rankingService } from '../../services/ranking-service.js';
import { processHighScores } from './arcade-ranking-screen.js';

const RANK_LABELS = ['1ST', '2ND', '3RD'];

function rankLabel(index) {
  // Mantiene la convencion visual de high score para el mini ranking.
  return RANK_LABELS[index] || `${index + 1}TH`;
}

function numberValue(value) {
  // Sanitiza datos recibidos por propiedades para que la UI nunca muestre NaN.
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

/**
 * Pantalla de victoria. Es un Web Component autonomo que recibe los datos
 * de la carrera por propiedades, los guarda en backend y luego refresca el Top 3.
 */
// TEMARIO 1.3.1 ESTRUCTURA Y ELEMENTOS AUTONOMO:
// Como lo hace: representa una pantalla completa de victoria como clase LitElement.
export class ArcadeVictoryScreen extends LitElement {
  // TEMARIO 1.3.2 DATA BINDING y 1.3.6 PERSONALIZACION:
  // Como lo hace: currentRunData y topPlayersData permiten que el padre configure
  // estadisticas, ranking y comportamiento visual del componente.
  // API publica y estado interno. currentRunData/topPlayersData llegan desde <snk-app>.
  static properties = {
    currentRunData: { type: Object },
    topPlayersData: { type: Array },
    syncedTopPlayers: { state: true },
    isLoading: { state: true },
    syncError: { state: true },
    isPersonalRecord: { state: true }
  };

  // Campos privados para evitar sincronizaciones duplicadas cuando Lit re-renderiza.
  #activeRunKey = '';
  #syncedRunKey = '';
  #syncRequestId = 0;
  #lastRawRankings = [];

  static styles = css`
    /* TEMARIO 1.2.2 SHADOW DOM:
       Como lo hace: encapsula el estilo arcade de victoria dentro del componente. */
    :host {
      display: block;
      width: min(920px, 94vw);
      color: #f5f2eb;
      font-family: "Press Start 2P", monospace;
      image-rendering: pixelated;
    }

    .cabinet {
      display: grid;
      gap: clamp(18px, 3vw, 28px);
      padding: clamp(20px, 4vw, 38px);
      border: 4px solid #d4a017;
      border-radius: 0;
      background:
        repeating-linear-gradient(0deg, rgba(245, 242, 235, 0.04) 0 2px, transparent 2px 7px),
        linear-gradient(180deg, rgba(7, 7, 7, 0.94), #000);
      box-shadow:
        inset 5px 5px 0 rgba(245, 242, 235, 0.06),
        inset -6px -6px 0 rgba(0, 0, 0, 0.9),
        0 0 0 5px #000,
        0 10px 0 #000;
    }

    header {
      display: grid;
      justify-items: center;
      gap: 10px;
      text-align: center;
      text-transform: uppercase;
    }

    h2 {
      margin: 0;
      color: #f5f2eb;
      font-size: clamp(24px, 5vw, 56px);
      line-height: 1.08;
      text-shadow:
        -3px 0 0 #000,
        3px 0 0 #000,
        0 -3px 0 #000,
        0 3px 0 #000,
        5px 5px 0 #d4a017,
        8px 8px 0 #8f6500;
    }

    .subtitle {
      margin: 0;
      color: rgba(245, 242, 235, 0.74);
      font-size: clamp(8px, 1vw, 10px);
      line-height: 1.8;
    }

    .run-panel {
      display: grid;
      gap: 14px;
      padding: 18px;
      border: 3px solid #5f543d;
      background: rgba(0, 0, 0, 0.82);
      box-shadow:
        inset 4px 4px 0 rgba(245, 242, 235, 0.05),
        inset -5px -5px 0 #000;
    }

    .run-title {
      margin: 0;
      color: #d4a017;
      font-size: clamp(8px, 1vw, 11px);
      line-height: 1.7;
      text-transform: uppercase;
    }

    .run-stats {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 14px;
    }

    .stat {
      display: grid;
      gap: 8px;
      min-height: 58px;
      padding: 12px;
      border: 2px solid #8a877f;
      background: #050505;
      box-shadow:
        inset 3px 3px 0 #1d1d1d,
        inset -4px -4px 0 #000;
      text-transform: uppercase;
    }

    .stat span {
      color: rgba(245, 242, 235, 0.68);
      font-size: 8px;
      line-height: 1.4;
    }

    .stat strong {
      color: #d4a017;
      font-size: clamp(18px, 3vw, 30px);
      line-height: 1;
    }

    .personal-record {
      margin: 0;
      color: #ffd700;
      font-size: clamp(9px, 1.2vw, 13px);
      line-height: 1.7;
      text-align: center;
      text-transform: uppercase;
      animation: record-blink 820ms steps(2, end) infinite;
    }

    .ranking-title {
      margin: 0;
      color: #f5f2eb;
      font-size: clamp(10px, 1.3vw, 15px);
      line-height: 1.6;
      text-transform: uppercase;
      text-shadow:
        2px 0 0 #000,
        0 2px 0 #000,
        3px 3px 0 #8f1c12;
    }

    .score-grid {
      display: grid;
      border: 2px solid #5f543d;
      background: rgba(0, 0, 0, 0.9);
    }

    .row {
      display: grid;
      grid-template-columns: 0.72fr minmax(110px, 1.5fr) 1fr 0.85fr;
      align-items: center;
      min-height: 46px;
      border-bottom: 2px solid rgba(245, 242, 235, 0.12);
    }

    .row:last-child {
      border-bottom: 0;
    }

    .cell {
      min-width: 0;
      padding: 0 10px;
      color: #f5f2eb;
      font-family: "VT323", "Press Start 2P", monospace;
      font-size: clamp(18px, 2vw, 24px);
      line-height: 1.1;
      text-transform: uppercase;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .head {
      min-height: 40px;
      background: #111;
    }

    .head .cell {
      color: #d4a017;
      font-family: "Press Start 2P", monospace;
      font-size: clamp(7px, 0.86vw, 10px);
      line-height: 1.5;
    }

    .pos,
    .score,
    .coins {
      text-align: right;
    }

    .top-1 .pos {
      color: #ffd700;
      animation: record-blink 900ms steps(2, end) infinite;
    }

    .top-2 .pos {
      color: #c0c0c0;
    }

    .top-3 .pos {
      color: #cd7f32;
    }

    .empty {
      margin: 0;
      padding: 18px;
      border: 2px solid #5f543d;
      background: #050505;
      color: rgba(245, 242, 235, 0.72);
      font-size: 9px;
      line-height: 1.8;
      text-align: center;
      text-transform: uppercase;
    }

    .syncing {
      color: #ffd700;
      animation: sync-blink 760ms steps(2, end) infinite;
    }

    .actions {
      display: flex;
      justify-content: center;
      flex-wrap: wrap;
      gap: 16px;
    }

    button {
      min-height: 54px;
      min-width: 180px;
      border: 3px solid #8a877f;
      border-radius: 0;
      background: #050505;
      color: #f5f2eb;
      cursor: pointer;
      font: 800 10px/1 "Press Start 2P", monospace;
      text-transform: uppercase;
      box-shadow:
        inset 3px 3px 0 #242424,
        inset -4px -4px 0 #000,
        0 0 0 3px #000,
        0 6px 0 #000;
    }

    button.primary {
      border-color: #d4a017;
      background: #c8382a;
      box-shadow:
        inset 4px 4px 0 #ff7658,
        inset -5px -5px 0 #8f1c12,
        0 0 0 3px #000,
        0 6px 0 #000;
    }

    button:focus {
      outline: 0;
    }

    button:focus-visible {
      border-color: #f5f2eb;
    }

    button:active {
      transform: translateY(4px);
      box-shadow:
        inset 2px 2px 0 #000,
        0 0 0 3px #000,
        0 2px 0 #000;
    }

    @keyframes record-blink {
      50% { filter: brightness(1.42); }
    }

    @keyframes sync-blink {
      50% { opacity: 0.38; }
    }

    @media (max-width: 620px) {
      .run-stats {
        grid-template-columns: 1fr;
      }

      .row {
        grid-template-columns: 0.62fr minmax(90px, 1.2fr) 0.88fr 0.72fr;
      }

      .cell {
        padding: 0 6px;
        font-size: 17px;
      }
    }
  `;

  constructor() {
    super();
    // Estado inicial de la pantalla mientras espera datos o sincronizacion.
    this.currentRunData = {};
    this.topPlayersData = [];
    this.syncedTopPlayers = [];
    this.isLoading = true;
    this.syncError = '';
    this.isPersonalRecord = false;
  }

  firstUpdated() {
    // TEMARIO 1.3.5 COMPORTAMIENTOS WEB COMPONENTS:
    // Como lo hace: firstUpdated inicia sincronizacion cuando el DOM interno ya existe.
    // firstUpdated corre cuando el Shadow DOM ya existe; dispara el primer sync.
    this.#syncVictoryFlow();
  }

  updated(changedProperties) {
    // TEMARIO 1.3.5 COMPORTAMIENTOS WEB COMPONENTS:
    // Como lo hace: updated detecta cambios de currentRunData y evita datos obsoletos.
    // Si el componente recibe otra carrera por propiedad, se vuelve a sincronizar.
    if (changedProperties.has('currentRunData')) this.#syncVictoryFlow();
  }

  render() {
    // TEMARIO 1.2.4 HTML TEMPLATES:
    // Como lo hace: renderiza estadisticas y mini ranking con template `html`.
    // Las estadisticas superiores leen directamente de currentRunData.
    const score = numberValue(this.currentRunData?.score ?? this.currentRunData?.distance);
    const coins = numberValue(this.currentRunData?.coins ?? this.currentRunData?.coinsCollected);
    return html`
      <section class="cabinet" aria-label="Pantalla de victoria">
        <header>
          <h2>Meta alcanzada</h2>
          <p class="subtitle">Ganaste la carrera: ${score}</p>
        </header>

        <section class="run-panel" aria-label="Estadisticas de esta carrera">
          <p class="run-title">Tus estadisticas de esta carrera:</p>
          <div class="run-stats">
            <div class="stat"><span>Score</span><strong>${score}</strong></div>
            <div class="stat"><span>Coins obtenidos</span><strong>${coins}</strong></div>
          </div>
          ${this.currentRunData?.isPersonalRecord || this.isPersonalRecord ? html`
            <p class="personal-record">Nuevo record personal!</p>
          ` : ''}
        </section>

        <section aria-label="Top 3 mundial">
          <p class="ranking-title">Top 3 mundial</p>
          ${this.#renderMiniRanking()}
        </section>

        <div class="actions">
          <button class="primary" type="button" @click=${this.#playAgain}>Jugar otra vez</button>
          <button type="button" @click=${this.#backMenu}>Menu</button>
        </div>
      </section>
    `;
  }

  #renderMiniRanking() {
    // Estados asincronos: carga, error o tabla Top 3.
    if (this.isLoading) {
      return html`<p class="empty syncing">Sincronizando con la base de datos...</p>`;
    }

    if (this.syncError) {
      return html`<p class="empty">${this.syncError}</p>`;
    }

    const source = this.syncedTopPlayers.length ? this.syncedTopPlayers : this.topPlayersData;
    // El mini ranking siempre muestra maximo 3 para no saturar pantalla de victoria.
    const topPlayers = Array.isArray(source) ? source.slice(0, 3) : [];
    if (!topPlayers.length) return html`<p class="empty">Ranking no disponible</p>`;

    return html`
      <div class="score-grid" role="table" aria-label="Top 3 mundial">
        <div class="row head" role="row">
          <span class="cell pos" role="columnheader">Pos</span>
          <span class="cell" role="columnheader">Usuario</span>
          <span class="cell score" role="columnheader">Score</span>
          <span class="cell coins" role="columnheader">Coins</span>
        </div>
        ${topPlayers.map((player, index) => html`
          <div class="row top-${index + 1}" role="row">
            <span class="cell pos" role="cell">${rankLabel(index)}</span>
            <span class="cell" role="cell">${player.playerName}</span>
            <span class="cell score" role="cell">${numberValue(player.score ?? player.distance)}</span>
            <span class="cell coins" role="cell">${numberValue(player.coins ?? player.coinsCollected)}</span>
          </div>
        `)}
      </div>
    `;
  }

  async saveCurrentRun(currentRunData) {
    // Normaliza el payload antes de enviarlo al backend para guardar historial.
    const score = numberValue(currentRunData?.score ?? currentRunData?.distance);
    const coins = numberValue(
      currentRunData?.coins ?? currentRunData?.coinsCollected ?? currentRunData?.monedasRecolectadas
    );

    return rankingService.saveRankingRecord({
      ...currentRunData,
      score,
      distance: score,
      coins,
      coinsCollected: coins,
      monedasRecolectadas: coins,
      difficulty: currentRunData?.difficulty || 'soldado'
    });
  }

  async fetchTop3Players() {
    // Trae ranking actualizado y reutiliza el mismo procesamiento del ranking global.
    this.#lastRawRankings = await rankingService.fetchRankings(50);
    return processHighScores(this.#lastRawRankings, 3);
  }

  async #syncVictoryFlow() {
    // TEMARIO 1.1.2 FUNCIONALIDAD:
    // Como lo hace: guarda la partida actual y luego obtiene el Top 3 actualizado.
    const currentRunData = this.currentRunData || {};
    // Evita hacer peticiones si aun no hay score valido de carrera.
    if (!this.#hasRunData(currentRunData)) {
      this.isLoading = false;
      return;
    }

    const runKey = this.#runKey(currentRunData);
    // runKey evita doble POST cuando Lit llama updated despues del primer render.
    if (!runKey || runKey === this.#activeRunKey || runKey === this.#syncedRunKey) return;

    // requestId invalida respuestas antiguas si llega una carrera nueva en paralelo.
    const requestId = ++this.#syncRequestId;
    this.#activeRunKey = runKey;
    this.isLoading = true;
    this.syncError = '';

    try {
      // Orden obligatorio: guardar primero, obtener ranking despues.
      await this.saveCurrentRun(currentRunData);
      const topPlayers = await this.fetchTop3Players();
      if (requestId !== this.#syncRequestId) return;

      this.syncedTopPlayers = topPlayers;
      this.isPersonalRecord = this.#isPersonalRecord(this.#lastRawRankings, currentRunData);
      this.#syncedRunKey = runKey;
    } catch {
      if (requestId !== this.#syncRequestId) return;
      this.syncedTopPlayers = [];
      this.syncError = 'No se pudo sincronizar el ranking';
    } finally {
      if (requestId === this.#syncRequestId) {
        this.isLoading = false;
        this.#activeRunKey = '';
      }
    }
  }

  #hasRunData(currentRunData) {
    return Boolean(
      currentRunData
      && (currentRunData.score != null || currentRunData.distance != null)
      && (
        currentRunData.coins != null
        || currentRunData.coinsCollected != null
        || currentRunData.monedasRecolectadas != null
      )
    );
  }

  #runKey(currentRunData) {
    return String(
      currentRunData.runId
      || currentRunData.run_id
      || [
        currentRunData.userId || currentRunData.user_id || currentRunData.playerName || 'player',
        currentRunData.score ?? currentRunData.distance ?? 0,
        currentRunData.coins ?? currentRunData.coinsCollected ?? currentRunData.monedasRecolectadas ?? 0,
        currentRunData.difficulty || 'soldado'
      ].join(':')
    );
  }

  #isPersonalRecord(rawRankings, currentRunData) {
    // Compara contra registros previos del mismo usuario excluyendo la carrera actual.
    const currentPlayer = String(currentRunData.playerName || '').trim().toLowerCase();
    const currentRunId = String(currentRunData.runId || currentRunData.run_id || '');
    if (!currentPlayer) return false;

    const currentScore = numberValue(currentRunData.score ?? currentRunData.distance);
    const previousBest = (Array.isArray(rawRankings) ? rawRankings : [])
      .filter((item) => String(item.playerName || '').trim().toLowerCase() === currentPlayer)
      .filter((item) => String(item.runId || item.run_id || '') !== currentRunId)
      .reduce((best, item) => Math.max(best, numberValue(item.score ?? item.distance)), 0);

    return currentScore > previousBest;
  }

  #playAgain = () => {
    // TEMARIO 1.3.3 EVENTOS Y LISTENERS:
    // Como lo hace: emite CustomEvent para que el padre reinicie el juego.
    // Evento de accion: el padre decide como reiniciar la carrera.
    this.dispatchEvent(new CustomEvent('play-again', { bubbles: true, composed: true }));
  };

  #backMenu = () => {
    // composed:true permite que el evento salga del Shadow DOM.
    this.dispatchEvent(new CustomEvent('back-menu', { bubbles: true, composed: true }));
  };
}

if (!customElements.get('arcade-victory-screen')) {
  // TEMARIO 1.2.1 CUSTOM ELEMENTS:
  // Como lo hace: registra la etiqueta <arcade-victory-screen>.
  // Registro del Custom Element autonomo.
  customElements.define('arcade-victory-screen', ArcadeVictoryScreen);
}
