import { LitElement, css, html } from 'lit';

/**
 * Pantalla final de derrota. Recibe datos por propiedades y comunica al padre
 * que debe abrir el ranking mediante un CustomEvent.
 */
// TEMARIO 1.3.1 ESTRUCTURA Y ELEMENTOS AUTONOMO:
// Como lo hace: encapsula la pantalla de derrota como Web Component Lit.
export class ArcadeGameOver extends LitElement {
  // TEMARIO 1.3.6 PERSONALIZAR WEB COMPONENTS:
  // Como lo hace: el padre pasa distance, coins y reason como propiedades.
  // API publica: <snk-app> pasa distancia, coins y razon del fallo.
  static properties = {
    distance: { type: Number },
    coins: { type: Number },
    reason: { type: String }
  };

  static styles = css`
    /* TEMARIO 1.2.2 SHADOW DOM:
       Como lo hace: los estilos de Game Over quedan aislados del resto de pantallas. */
    :host {
      position: fixed;
      inset: 0;
      z-index: 60;
      display: grid;
      place-items: center;
      color: #f5f2eb;
      font-family: "Press Start 2P", monospace;
      image-rendering: pixelated;
    }

    .screen {
      position: absolute;
      inset: 0;
      display: grid;
      place-items: center;
      padding: clamp(18px, 4vw, 48px);
      background:
        repeating-linear-gradient(0deg, rgba(245, 242, 235, 0.035) 0 2px, transparent 2px 7px),
        linear-gradient(180deg, rgba(88, 4, 8, 0), rgba(7, 0, 0, 0.98) 66%, #000);
      animation: fade-to-black 1900ms steps(12, end) both;
    }

    .panel {
      width: min(720px, 92vw);
      display: grid;
      justify-items: center;
      gap: clamp(20px, 3vw, 32px);
      padding: clamp(24px, 4vw, 42px);
      border: 4px solid #5f1a16;
      background: rgba(5, 0, 0, 0.86);
      box-shadow:
        inset 5px 5px 0 rgba(245, 242, 235, 0.05),
        inset -6px -6px 0 rgba(0, 0, 0, 0.82),
        0 0 0 5px #050505,
        0 10px 0 #000;
      opacity: 0;
      transform: translateY(14px);
      animation: reveal-panel 650ms steps(5, end) 1350ms forwards;
    }

    h1 {
      margin: 0;
      color: #e3392e;
      font-size: clamp(28px, 7vw, 72px);
      line-height: 1.05;
      text-align: center;
      text-transform: uppercase;
      text-shadow:
        -3px 0 0 #000,
        3px 0 0 #000,
        0 -3px 0 #000,
        0 3px 0 #000,
        5px 5px 0 #7c120e,
        8px 8px 0 #1b0000;
    }

    .reason {
      margin: 0;
      color: rgba(245, 242, 235, 0.72);
      font-size: clamp(8px, 1.2vw, 11px);
      line-height: 1.7;
      text-align: center;
      text-transform: uppercase;
    }

    .summary {
      width: min(520px, 100%);
      display: grid;
      gap: 12px;
    }

    .stat {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      gap: 16px;
      align-items: center;
      min-height: 48px;
      padding: 0 14px;
      border: 2px solid #7b7567;
      background: #050505;
      box-shadow:
        inset 3px 3px 0 #1f1f1f,
        inset -4px -4px 0 #000;
      font-size: clamp(8px, 1.2vw, 11px);
      line-height: 1.35;
      text-transform: uppercase;
    }

    .stat strong {
      color: #d4a017;
      font-size: clamp(11px, 1.8vw, 17px);
    }

    button {
      min-height: 58px;
      min-width: min(280px, 100%);
      border: 4px solid #d4a017;
      border-radius: 0;
      background: #c8382a;
      color: #f5f2eb;
      cursor: pointer;
      font: 800 clamp(10px, 1.35vw, 14px)/1 "Press Start 2P", monospace;
      text-transform: uppercase;
      box-shadow:
        inset 4px 4px 0 #ff7658,
        inset -5px -5px 0 #8f1c12,
        0 0 0 4px #050505,
        0 7px 0 #000;
      animation: blink-button 820ms steps(2, end) infinite;
    }

    button:focus {
      outline: 0;
    }

    button:focus-visible {
      border-color: #f5f2eb;
      box-shadow:
        inset 4px 4px 0 #ff7658,
        inset -5px -5px 0 #8f1c12,
        0 0 0 4px #050505,
        0 0 0 8px #d4a017;
    }

    button:active {
      transform: translateY(4px);
      box-shadow:
        inset 3px 3px 0 #8f1c12,
        inset -2px -2px 0 #ff7658,
        0 0 0 4px #050505,
        0 2px 0 #000;
    }

    @keyframes fade-to-black {
      from { background-color: rgba(0, 0, 0, 0); }
      to { background-color: rgba(0, 0, 0, 1); }
    }

    @keyframes reveal-panel {
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    @keyframes blink-button {
      50% { filter: brightness(1.3); }
    }
  `;

  constructor() {
    super();
    // Valores iniciales para renderizar aun si el motor no envio detalle.
    this.distance = 0;
    this.coins = 0;
    this.reason = '';
  }

  render() {
    // TEMARIO 1.2.4 HTML TEMPLATES y 1.3.2 DATA BINDING:
    // Como lo hace: interpolar distance/coins/reason actualiza la UI con datos del motor.
    // Render declarativo de Lit con animacion CSS encapsulada en Shadow DOM.
    return html`
      <section class="screen" aria-label="Game Over">
        <div class="panel">
          <h1>Game Over</h1>
          ${this.reason ? html`<p class="reason">${this.reason}</p>` : ''}
          <div class="summary" aria-label="Resumen de partida">
            <div class="stat"><span>Distancia</span><strong>${this.distance}</strong></div>
            <div class="stat"><span>Coins obtenidas</span><strong>${this.coins}</strong></div>
          </div>
          <button type="button" @click=${this.#viewRanking}>Ver ranking</button>
        </div>
      </section>
    `;
  }

  #viewRanking = () => {
    // TEMARIO 1.3.3 EVENTOS Y LISTENERS:
    // Como lo hace: el boton emite view-ranking para navegar sin acoplarse al padre.
    // El evento atraviesa Shadow DOM para que el componente raiz cambie de pantalla.
    this.dispatchEvent(new CustomEvent('view-ranking', {
      bubbles: true,
      composed: true,
      detail: { source: 'game-over' }
    }));
  };
}

if (!customElements.get('arcade-game-over')) {
  // TEMARIO 1.2.1 CUSTOM ELEMENTS:
  // Como lo hace: registra la etiqueta <arcade-game-over>.
  // Registro del Custom Element autonomo.
  customElements.define('arcade-game-over', ArcadeGameOver);
}
