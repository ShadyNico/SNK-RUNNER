import { html, LitElement } from 'lit';
import { engine, GameEvents } from '../../services/game-engine.js';
import { obstacleStyles } from './snk-obstacles.styles.js';

/**
 * Componente visual responsable de convertir el estado del motor fisico
 * en nodos DOM posicionados dentro del escenario. La clase no calcula fisica:
 * escucha snapshots del GameEngine y los representa con templates Lit.
 */
// TEMARIO 1.3.1 ESTRUCTURA Y ELEMENTOS AUTONOMO:
// Como lo hace: este componente extiende LitElement y se registra como <snk-obstacles>.
export class SnkObstacles extends LitElement {
  // TEMARIO 1.2.2 SHADOW DOM:
  // Como lo hace: los estilos de obstaculos quedan aislados del resto de la pagina.
  // `static styles` activa Shadow DOM estilizado: los estilos quedan encapsulados
  // dentro del componente y no contaminan otras pantallas del juego.
  static styles = obstacleStyles;

  // Propiedades reactivas de Lit. Cuando cualquiera cambia, Lit agenda un render.
  static properties = {
    // Lista de entidades visibles: barriles, plataformas, monedas y gas.
    obstacles: { state: true },
    // Hitbox actual del jugador; se usa solo para visualizar debug fisico.
    playerHitbox: { state: true },
    // Atributo booleano opcional. En produccion queda falso para ocultar guias rojas.
    debug: { type: Boolean }
  };

  constructor() {
    super();
    // Estado inicial seguro: renderiza vacio antes del primer TICK del motor.
    this.obstacles = [];
    this.playerHitbox = null;
    this.debug = false;
  }

  connectedCallback() {
    super.connectedCallback();
    // TEMARIO 1.3.5 COMPORTAMIENTOS WEB COMPONENTS:
    // Como lo hace: al conectarse al DOM se suscribe al evento TICK del motor.
    // Al entrar al DOM, el componente se suscribe al loop del juego.
    // Esto demuestra el ciclo de vida de Web Components aplicado a gameplay.
    engine.addEventListener(GameEvents.TICK, this.#onTick);
  }

  disconnectedCallback() {
    // Al salir del DOM, se elimina el listener para evitar fugas de memoria
    // o actualizaciones sobre un componente destruido.
    engine.removeEventListener(GameEvents.TICK, this.#onTick);
    super.disconnectedCallback();
  }

  render() {
    // TEMARIO 1.2.4 HTML TEMPLATES y 1.3.4 DOM-LOCAL:
    // Como lo hace: renderiza el DOM interno desde `html` sin tocar document global.
    // El template Lit transforma cada entidad del snapshot en un div posicionado.
    // La interpolacion ${...} es data binding: DOM y estado JS quedan conectados.
    return html`
      ${this.obstacles.map((item) => html`
        <div class=${this.#itemClass(item)} style=${this.#itemStyle(item)}></div>
      `)}
      ${this.debug ? this.#renderDebugHitboxes() : ''}
    `;
  }

  #onTick = ({ detail }) => {
    // TEMARIO 1.3.2 DATA BINDING:
    // Como lo hace: actualiza `this.obstacles`; Lit re-renderiza la lista visual.
    // `detail` viene del CustomEvent emitido por GameEngine.
    // Asignar arrays nuevos a propiedades reactivas dispara render en Lit.
    this.obstacles = detail.obstacles;
    this.playerHitbox = detail.player?.hitbox || null;
  };

  #itemStyle(item) {
    // Se usan custom properties CSS para que el archivo de estilos controle
    // escala y animacion mientras JS conserva coordenadas logicas del mundo.
    return `left:${item.x}%; --world-bottom:${this.#visualBottom(item)}; --world-width:${item.width || 8}; --world-height:${item.height || 4}; --roof-tilt:${item.tilt || 0}deg; --damage:${item.damageLevel || 1};`;
  }

  #itemClass(item) {
    // La clase semantica por tipo permite que CSS dibuje cada entidad con skin arcade.
    return `world-item ${item.type || 'barrel'} ${item.roofVariant || ''} damage-${item.damageLevel || 1} ${item.broken ? 'broken' : ''}`;
  }

  #visualBottom(item) {
    // Las plataformas usan y como superficie superior; visualmente se resta altura
    // para que el bloque se dibuje debajo de esa superficie de colision.
    if (item.type === 'platform') return (item.y || 0) - (item.height || 0);
    return item.y || 0;
  }

  #renderDebugHitboxes() {
    // Modo de diagnostico: dibuja las cajas matematicas que usa AABB.
    // No se muestra por defecto para mantener acabado de produccion.
    const platformBoxes = this.obstacles
      .filter((item) => item.type === 'platform' && item.hitbox)
      .map((item) => html`<div class="debug-hitbox debug-platform" style=${this.#debugStyle(item.hitbox)}></div>`);

    return html`
      ${platformBoxes}
      ${this.playerHitbox ? html`<div class="debug-hitbox debug-player" style=${this.#debugStyle(this.playerHitbox)}></div>` : ''}
    `;
  }

  #debugStyle(box) {
    // Convierte coordenadas del motor a CSS absoluto para comparar sprite vs hitbox.
    const width = Math.max(0, (box.right || 0) - (box.left || 0));
    const height = Math.max(0, (box.top || 0) - (box.bottom || 0));
    return `left:${box.left || 0}%; bottom:calc(15.2% + ${(box.bottom || 0) * 0.62}vh); width:${width}vw; height:${height * 0.62}vh;`;
  }
}

if (!customElements.get('snk-obstacles')) {
  // TEMARIO 1.2.1 CUSTOM ELEMENTS:
  // Como lo hace: define la etiqueta autonoma <snk-obstacles>.
  // Registro del Custom Element autonomo: permite usar <snk-obstacles>.
  customElements.define('snk-obstacles', SnkObstacles);
}
