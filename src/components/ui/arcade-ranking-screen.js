import { LitElement, css, html } from 'lit';
import { rankingService } from '../../services/ranking-service.js';

// Etiquetas clasicas de arcade para los primeros lugares del ranking.
const RANK_LABELS = ['1ST', '2ND', '3RD'];

// Peso numerico para desempatar: mayor dificultad tiene prioridad academica/ludica.
const DIFFICULTY_WEIGHT = Object.freeze({
  normal: 0,
  cadete: 1,
  soldado: 2,
  veterano: 3
});

function rankLabel(index) {
  // Si pasa del Top 3, se usa una etiqueta generica basada en la posicion.
  return RANK_LABELS[index] || `${index + 1}TH`;
}

function normalizePlayerName(value) {
  // Normaliza usuario para comparar duplicados sin depender de mayusculas/espacios.
  return String(value || '').trim().toUpperCase();
}

function firstDefined(...values) {
  return values.find((value) => value !== undefined && value !== null);
}

function normalizeFieldName(value) {
  // Permite comparar "coins_collected", "coinsCollected" o "Coins Collected" como el mismo campo.
  return String(value || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

function readField(item, fieldNames) {
  // Lectura defensiva: soporta distintos nombres de columna devueltos por MariaDB/API.
  if (!item || typeof item !== 'object') return undefined;

  for (const fieldName of fieldNames) {
    if (item[fieldName] !== undefined && item[fieldName] !== null) return item[fieldName];
  }

  const normalizedNames = new Set(fieldNames.map((name) => normalizeFieldName(name)));
  for (const [key, value] of Object.entries(item)) {
    if (value !== undefined && value !== null && normalizedNames.has(normalizeFieldName(key))) {
      return value;
    }
  }

  return undefined;
}

function numericValue(...values) {
  // Convierte el primer valor numerico valido; evita NaN en ordenamiento/render.
  for (const value of values) {
    const number = Number(value);
    if (Number.isFinite(number)) return number;
  }
  return 0;
}

function normalizeDifficulty(value) {
  // Dificultad desconocida cae en "normal" para no romper clases CSS ni sort.
  const difficulty = String(value || '').trim().toLowerCase();
  return Object.prototype.hasOwnProperty.call(DIFFICULTY_WEIGHT, difficulty) ? difficulty : 'normal';
}

function difficultyWeight(value) {
  return DIFFICULTY_WEIGHT[normalizeDifficulty(value)] || 0;
}

function timestampValue(value) {
  const time = new Date(value || 0).getTime();
  return Number.isFinite(time) ? time : 0;
}

function compareRankingRecords(a, b) {
  // Orden principal: mayor puntuacion. Desempates: dificultad, coins y fecha reciente.
  const scoreDiff = numericValue(b.score, b.puntuacion, b.distance) - numericValue(a.score, a.puntuacion, a.distance);
  if (scoreDiff !== 0) return scoreDiff;

  const difficultyDiff = difficultyWeight(b.difficulty ?? b.dificultad) - difficultyWeight(a.difficulty ?? a.dificultad);
  if (difficultyDiff !== 0) return difficultyDiff;

  const coinDiff = numericValue(b.coins, b.coinsCollected, b.monedas) - numericValue(a.coins, a.coinsCollected, a.monedas);
  if (coinDiff !== 0) return coinDiff;

  return timestampValue(b.playedAt ?? b.fecha) - timestampValue(a.playedAt ?? a.fecha);
}

function rankingUserKey(item, index) {
  // Clave estable de deduplicacion por usuario despues de normalizar campos.
  return normalizePlayerName(readField(item, [
    'playerName',
    'player_name',
    'username',
    'usuario',
    'user',
    'player',
    'nickname',
    'name',
    'nombre'
  ]) || `Desconocido ${index + 1}`);
}

export function getTopScoresPerUser(rawData) {
  // Conserva solo la mejor partida por usuario para que el ranking sea competitivo.
  const bestByUser = new Map();

  for (const [index, item] of (Array.isArray(rawData) ? rawData : []).entries()) {
    const sourceItem = item && typeof item === 'object' ? item : {};
    const userKey = rankingUserKey(sourceItem, index);
    const currentBest = bestByUser.get(userKey);

    if (!currentBest || compareRankingRecords(sourceItem, currentBest) < 0) {
      bestByUser.set(userKey, sourceItem);
    }
  }

  return [...bestByUser.values()].sort(compareRankingRecords);
}

export function processHighScores(rawData, limit = null) {
  // Fase 1: asegurar que siempre trabajamos con un array.
  const rawArray = Array.isArray(rawData) ? rawData : [];

  // Fase 2: mapear cada fila cruda a un contrato unico para la UI.
  const normalizedRankings = rawArray.map((item, index) => {
    const sourceItem = item && typeof item === 'object' ? item : {};
    const playerName = normalizePlayerName(readField(sourceItem, [
      'playerName',
      'player_name',
      'username',
      'usuario',
      'user',
      'player',
      'nickname',
      'name',
      'nombre'
    ]) || `Desconocido ${index + 1}`);

    const score = numericValue(readField(sourceItem, [
      'score',
      'distance',
      'bestScore',
      'best_score',
      'puntuacion',
      'puntos',
      'points',
      'distancia'
    ]));

    const coins = numericValue(readField(sourceItem, [
      'coins',
      'coinsCollected',
      'coins_collected',
      'awardedCoins',
      'awarded_coins',
      'monedas',
      'monedasRecolectadas',
      'monedas_recolectadas'
    ]));

    const difficulty = normalizeDifficulty(readField(sourceItem, [
      'difficulty',
      'dificultad',
      'difficultyLevel',
      'difficulty_level'
    ]) || 'NORMAL');

    const playedAt = readField(sourceItem, [
      'playedAt',
      'played_at',
      'lastRunAt',
      'last_run_at',
      'createdAt',
      'created_at',
      'fecha',
      'date'
    ]) || '---';

    return {
      ...sourceItem,
      // playerName es el campo canonico que renderiza la tabla.
      playerName,
      usuario: playerName,
      score,
      puntuacion: score,
      distance: score,
      // Coins del ranking = coins ganadas en ESTA carrera guardada, nunca el total de la cuenta.
      coins,
      coinsCollected: coins,
      difficulty,
      dificultad: difficulty,
      playedAt,
      fecha: playedAt,
      avatar: readField(sourceItem, ['avatar', 'avatarName', 'avatar_name']) || sourceItem.avatar || 'soldier'
    };
  });

  // Fase 3: deduplicar por usuario y ordenar por score competitivo.
  const sortedScores = getTopScoresPerUser(normalizedRankings);

  // Fase 4: aplicar limite solo cuando el consumidor lo pide. Ranking global usa todo.
  const limitNumber = Number(limit);
  return Number.isFinite(limitNumber) && limitNumber > 0 ? sortedScores.slice(0, limitNumber) : sortedScores;
}

function formatDate(value) {
  if (!value) return '--/--/--';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '--/--/--';
  return date.toLocaleDateString('es-EC', {
    year: '2-digit',
    month: '2-digit',
    day: '2-digit'
  });
}

function formatDifficulty(value) {
  return normalizeDifficulty(value).toUpperCase();
}

function extractRankingRows(data) {
  // Acepta respuestas planas o anidadas: Array directo, data.rows, data.payload, etc.
  if (Array.isArray(data)) return data;
  if (!data || typeof data !== 'object') return [];

  const candidates = [
    data.rankings,
    data.ranking,
    data.players,
    data.users,
    data.records,
    data.rows,
    data.results,
    data.data,
    data.payload
  ];

  for (const candidate of candidates) {
    if (Array.isArray(candidate)) return candidate;
    if (candidate && typeof candidate === 'object') {
      const nested = extractRankingRows(candidate);
      if (nested.length) return nested;
    }
  }

  return [];
}

// TEMARIO 1.3.1 ESTRUCTURA Y ELEMENTOS AUTONOMO:
// Como lo hace: define una pantalla independiente de high scores basada en LitElement.
export class ArcadeRankingScreen extends LitElement {
  // TEMARIO 1.3.2 DATA BINDING y 1.3.6 PERSONALIZACION:
  // Como lo hace: `rankings`, `isLoading`, `error` y `currentPlayer`
  // controlan el render y permiten configurar el componente desde <snk-app>.
  // Declaracion reactiva en JS nativo: equivalente a @state/@property con decoradores.
  static get properties() {
    return {
      rankings: { state: true },
      isLoading: { state: true },
      error: { state: true },
      saveStatus: { state: true },
      saveMessage: { state: true },
      gameData: { type: Object },
      currentPlayer: { type: String }
    };
  }

  static styles = css`
    /* TEMARIO 1.2.2 SHADOW DOM:
       Como lo hace: estos estilos viven dentro del Shadow Root de <arcade-ranking-screen>. */
    :host {
      display: block;
      width: min(1080px, 94vw);
      color: #f5f2eb;
      font-family: "Press Start 2P", monospace;
      image-rendering: pixelated;
    }

    .cabinet {
      position: relative;
      display: grid;
      gap: 24px;
      padding: clamp(20px, 4vw, 40px);
      border: 4px solid #d4a017;
      border-radius: 0;
      overflow: hidden;
      background:
        repeating-linear-gradient(0deg, rgba(245, 242, 235, 0.04) 0 2px, transparent 2px 7px),
        linear-gradient(180deg, #050505, #000);
      box-shadow:
        inset 5px 5px 0 rgba(245, 242, 235, 0.06),
        inset -6px -6px 0 rgba(0, 0, 0, 0.9),
        0 0 0 5px #000,
        0 10px 0 #000;
    }

    .cabinet::before {
      content: "";
      position: absolute;
      inset: 0;
      z-index: 0;
      background:
        repeating-linear-gradient(0deg, rgba(255, 255, 255, 0.055) 0 1px, transparent 1px 5px);
      opacity: 0.48;
      pointer-events: none;
    }

    header,
    .score-grid,
    .empty,
    .actions {
      position: relative;
      z-index: 1;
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
      color: #d4a017;
      font-family: "Press Start 2P", monospace;
      font-size: clamp(22px, 5vw, 54px);
      line-height: 1.1;
      text-shadow:
        -3px 0 0 #000,
        3px 0 0 #000,
        0 -3px 0 #000,
        0 3px 0 #000,
        5px 5px 0 #8f6500;
    }

    .subtitle {
      margin: 0;
      color: rgba(245, 242, 235, 0.68);
      font-family: "Press Start 2P", monospace;
      font-size: clamp(8px, 1vw, 10px);
      line-height: 1.8;
    }

    .save-status {
      position: absolute;
      z-index: 2;
      top: 14px;
      right: 14px;
      max-width: min(360px, calc(100% - 28px));
      padding: 12px;
      border: 2px solid #d4a017;
      background: #050505;
      color: #56d364;
      font-family: "Press Start 2P", monospace;
      font-size: 8px;
      line-height: 1.7;
      text-transform: uppercase;
      box-shadow:
        inset 3px 3px 0 #1d1d1d,
        inset -4px -4px 0 #000,
        0 0 0 3px #000;
    }

    .save-status.failed {
      border-color: #c8382a;
      color: #ff6a4f;
    }

    .score-grid {
      display: grid;
      max-height: min(340px, 44vh);
      overflow: auto;
      border: 2px solid #5f543d;
      background: rgba(0, 0, 0, 0.9);
      scrollbar-color: #d4a017 #050505;
      scrollbar-width: thin;
    }

    .score-grid::-webkit-scrollbar {
      width: 12px;
      height: 12px;
      background: #050505;
    }

    .score-grid::-webkit-scrollbar-track {
      background: #050505;
      border-left: 2px solid #000;
    }

    .score-grid::-webkit-scrollbar-thumb {
      border: 2px solid #000;
      border-radius: 0;
      background:
        repeating-linear-gradient(
          0deg,
          #ffd700 0 6px,
          #8f6500 6px 12px
        );
    }

    .score-grid::-webkit-scrollbar-corner {
      background: #050505;
    }

    .row {
      display: grid;
      grid-template-columns:
        62px
        78px
        minmax(132px, 1.35fr)
        minmax(126px, 1fr)
        minmax(124px, 0.92fr)
        minmax(86px, 0.72fr)
        minmax(96px, 0.85fr);
      align-items: center;
      min-width: 850px;
      min-height: 52px;
      border-bottom: 2px solid rgba(245, 242, 235, 0.12);
    }

    .row:last-child {
      border-bottom: 0;
    }

    .body-row {
      opacity: 0;
      transform: translateY(8px);
      animation: memory-load 420ms steps(5, end) forwards;
      animation-delay: var(--delay);
    }

    .cell {
      min-width: 0;
      padding: 0 10px;
      color: #f5f2eb;
      font-family: "VT323", "Press Start 2P", monospace;
      font-size: clamp(18px, 2vw, 24px);
      line-height: 1.1;
      letter-spacing: 0;
      text-transform: uppercase;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .head {
      position: sticky;
      top: 0;
      z-index: 2;
      min-height: 44px;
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
    .coins,
    .date {
      text-align: right;
    }

    .difficulty-cell {
      text-align: center;
    }

    .difficulty-cadete {
      color: #75d6ff;
    }

    .difficulty-soldado {
      color: #ffd95a;
    }

    .difficulty-veterano {
      color: #ff6a4f;
    }

    .difficulty-normal {
      color: #d7d7d7;
    }

    .avatar-cell {
      display: grid;
      place-items: center;
    }

    .avatar {
      width: 24px;
      height: 24px;
      display: block;
      background:
        linear-gradient(#f5f2eb 0 0) 8px 0 / 8px 4px no-repeat,
        linear-gradient(#d4a017 0 0) 4px 4px / 16px 8px no-repeat,
        linear-gradient(#75d6ff 0 0) 8px 8px / 8px 4px no-repeat,
        linear-gradient(#c8382a 0 0) 4px 12px / 16px 8px no-repeat,
        linear-gradient(#5f543d 0 0) 0 20px / 8px 4px no-repeat,
        linear-gradient(#5f543d 0 0) 16px 20px / 8px 4px no-repeat;
      image-rendering: pixelated;
    }

    .current-player {
      background: rgba(255, 255, 255, 0.1);
      box-shadow:
        inset 4px 0 0 #75d6ff,
        inset -4px 0 0 rgba(117, 214, 255, 0.42);
      animation:
        memory-load 420ms steps(5, end) forwards,
        current-player-blink 1200ms steps(2, end) infinite;
      animation-delay: var(--delay), calc(var(--delay) + 420ms);
    }

    .top-1 .pos {
      color: #ffd700;
      animation: gold-blink 900ms steps(2, end) infinite;
    }

    .top-2 .pos {
      color: #c0c0c0;
    }

    .top-3 .pos {
      color: #cd7f32;
    }

    .empty {
      margin: 0;
      padding: 32px 14px;
      border: 2px solid #5f543d;
      background: #050505;
      color: rgba(245, 242, 235, 0.72);
      font-family: "Press Start 2P", monospace;
      font-size: clamp(8px, 1vw, 11px);
      line-height: 1.8;
      text-align: center;
      text-transform: uppercase;
    }

    .actions {
      display: flex;
      justify-content: center;
      gap: 18px;
      flex-wrap: wrap;
    }

    button {
      min-height: 50px;
      min-width: 170px;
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

    button:focus {
      outline: 0;
    }

    button:focus-visible {
      border-color: #d4a017;
    }

    button:active {
      transform: translateY(4px);
      box-shadow:
        inset 2px 2px 0 #000,
        0 0 0 3px #000,
        0 2px 0 #000;
    }

    @keyframes memory-load {
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    @keyframes gold-blink {
      50% { color: #fff3a6; }
    }

    @keyframes current-player-blink {
      50% { background: rgba(117, 214, 255, 0.16); }
    }

    @media (max-width: 820px) {
      .row {
        grid-template-columns:
          52px
          62px
          minmax(104px, 1.1fr)
          minmax(104px, 0.92fr)
          minmax(106px, 0.9fr)
          minmax(74px, 0.72fr)
          minmax(86px, 0.82fr);
        min-width: 720px;
      }

      .cell {
        padding: 0 6px;
        font-size: 17px;
      }

      .head .cell {
        font-size: 7px;
      }

      .avatar {
        width: 20px;
        height: 20px;
      }
    }
  `;

  constructor() {
    super();
    // Valores iniciales para que render() pueda ejecutarse antes del fetch.
    this.rankings = [];
    this.isLoading = true;
    this.error = '';
    this.saveStatus = '';
    this.saveMessage = '';
    this.gameData = null;
    this.currentPlayer = '';
  }

  connectedCallback() {
    super.connectedCallback();
    // TEMARIO 1.3.5 COMPORTAMIENTOS WEB COMPONENTS:
    // Como lo hace: al conectarse inicia el fetch y/o guardado del ranking.
    // Al conectarse, arranca el flujo asincrono de guardado opcional y lectura de ranking.
    this.#start();
  }

  render() {
    // TEMARIO 1.2.4 HTML TEMPLATES:
    // Como lo hace: el gabinete arcade se declara con `html` y expresiones reactivas.
    // Template principal del gabinete arcade. Lit actualiza solo los nodos afectados.
    return html`
      <section class="cabinet" aria-label="High scores">
        ${this.saveMessage ? html`
          <div class="save-status ${this.saveStatus === 'failed' ? 'failed' : ''}">
            ${this.saveMessage}
          </div>
        ` : ''}

        <header>
          <h2>High Scores</h2>
          <p class="subtitle">Ranking / historial global de partidas</p>
        </header>

        ${this.#renderTable()}

        <div class="actions">
          <button type="button" @click=${this.#backToMenu}>Menu</button>
        </div>
      </section>
    `;
  }

  async fetchRankings() {
    // TEMARIO 1.1.2 FUNCIONALIDAD:
    // Como lo hace: consulta /api/rankings, normaliza filas y actualiza this.rankings.
    // Estado de carga reactivo: muestra mensaje hasta que llegue MariaDB.
    this.isLoading = true;
    this.error = '';
    const url = '/api/rankings?limit=all';
    try {
      console.log('1. Llamando a la API en la URL:', url);
      const response = await fetch(url, { credentials: 'include' });
      console.log('2. Respuesta cruda (Raw):', response);
      const data = await response.json();
      console.log('3. Datos parseados (JSON):', data);

      if (!response.ok) {
        throw new Error(data?.error || `HTTP ${response.status}`);
      }

      const rawRankings = extractRankingRows(data);
      console.log('3.1. Array usado por el ranking:', rawRankings);
      console.log('Objeto crudo de la BD:', rawRankings[0]);
      // Normaliza, deduplica por usuario y ordena antes de pintar.
      const processedRankings = processHighScores(rawRankings);
      console.log('3.2. Rankings normalizados para render:', processedRankings);
      // Asignar un array nuevo garantiza que Lit detecte el cambio.
      this.rankings = [...processedRankings];
      this.requestUpdate('rankings');
    } catch (error) {
      console.error('4. ERROR CRÍTICO EN EL FETCH:', error);
      this.rankings = [];
      this.error = error.message || 'CONNECTION LOST';
    } finally {
      this.isLoading = false;
    }
  }

  async verifyAndSaveRecord(gameData) {
    // Si el componente recibe gameData, primero intenta persistirlo en backend.
    this.isLoading = true;
    this.saveStatus = '';
    this.saveMessage = '';
    try {
      await rankingService.saveRankingRecord(gameData);
      this.saveStatus = 'stored';
      this.saveMessage = 'RECORD STORED SUCCESSFULLY';
      await this.#holdMessage();
      return true;
    } catch {
      this.saveStatus = 'failed';
      this.saveMessage = 'CONNECTION LOST - DATA NOT SAVED';
      await this.#holdMessage();
      return false;
    }
  }

  async #start() {
    // Flujo intencional: guardar carrera actual antes de pedir el ranking actualizado.
    if (this.gameData) {
      await this.verifyAndSaveRecord(this.gameData);
    }
    await this.fetchRankings();
  }

  #renderTable() {
    // TEMARIO 1.3.4 COMPONENTES BASADOS EN DOM-LOCAL:
    // Como lo hace: genera filas dentro del Shadow DOM usando el array reactivo `rankings`.
    // Usa siempre la propiedad reactiva this.rankings como fuente de verdad visual.
    const rankings = Array.isArray(this.rankings) ? this.rankings : [];
    if (this.isLoading) return html`<p class="empty">Loading memory banks...</p>`;
    if (this.error) return html`<p class="empty">${this.error}</p>`;
    if (rankings.length === 0) return html`<p class="empty">Sin registros en MariaDB</p>`;

    return html`
      <div class="score-grid" role="table" aria-label="High scores">
        <div class="row head" role="row">
          <span class="cell pos" role="columnheader">Pos</span>
          <span class="cell avatar-cell" role="columnheader">Avatar</span>
          <span class="cell" role="columnheader">Usuario</span>
          <span class="cell score" role="columnheader">Puntuacion</span>
          <span class="cell difficulty-cell" role="columnheader">Dificultad</span>
          <span class="cell coins" role="columnheader">Coins</span>
          <span class="cell date" role="columnheader">Fecha</span>
        </div>
        ${rankings.map((item, index) => {
          // TEMARIO 1.3.2 DATA BINDING:
          // Como lo hace: cada celda interpola datos de `item` con ${...}.
          // Resalta al usuario logueado si aparece en la tabla.
          const isCurrentPlayer = normalizePlayerName(item.playerName) === normalizePlayerName(this.currentPlayer);
          const difficulty = normalizeDifficulty(item.difficulty);
          const runCoins = numericValue(item.coins, item.coinsCollected);
          return html`
          <div class="row body-row top-${index + 1} ${isCurrentPlayer ? 'current-player' : ''}" role="row" style="--delay:${index * 90}ms">
            <span class="cell pos" role="cell">${rankLabel(index)}</span>
            <span class="cell avatar-cell" role="cell"><span class="avatar" title=${item.avatar || 'soldier'}></span></span>
            <span class="cell" role="cell">${item.playerName}</span>
            <span class="cell score" role="cell">${item.score ?? item.distance ?? 0}</span>
            <span class="cell difficulty-cell difficulty-${difficulty}" role="cell">${formatDifficulty(difficulty)}</span>
            <span class="cell coins" role="cell">${runCoins}</span>
            <span class="cell date" role="cell">${formatDate(item.playedAt)}</span>
          </div>
        `;})}
      </div>
    `;
  }

  #holdMessage() {
    return new Promise((resolve) => {
      window.setTimeout(resolve, 900);
    });
  }

  #backToMenu = () => {
    // CustomEvent compuesto: atraviesa Shadow DOM para que <snk-app> lo escuche.
    this.dispatchEvent(new CustomEvent('back-menu', {
      bubbles: true,
      composed: true,
      detail: { source: 'ranking' }
    }));
  };
}

if (!customElements.get('arcade-ranking-screen')) {
  // TEMARIO 1.2.1 CUSTOM ELEMENTS:
  // Como lo hace: registra la etiqueta <arcade-ranking-screen>.
  // Registro del elemento autonomo para usar <arcade-ranking-screen>.
  customElements.define('arcade-ranking-screen', ArcadeRankingScreen);
}
