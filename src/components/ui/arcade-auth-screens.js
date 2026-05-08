import { css, html, LitElement } from 'lit';

// Estilos compartidos por login y registro. Lit los inyecta dentro del Shadow DOM.
const authScreenStyles = css`
  /* Fuente pixelada cargada desde index.html; no declararla dentro de estilos Lit. */

  :host {
    position: fixed;
    inset: 0;
    z-index: 26;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100vw;
    height: 100vh;
    overflow: hidden;
    color: #f8f4e6;
    font-family: "Press Start 2P", "Lucida Console", monospace;
    image-rendering: crisp-edges;
    image-rendering: pixelated;
    -ms-interpolation-mode: nearest-neighbor;
  }

  :host::before {
    content: "";
    position: absolute;
    inset: 0;
    background-image: url("/assets/backgrounds/principal.jpg");
    background-size: cover;
    background-position: center;
    image-rendering: crisp-edges;
    image-rendering: pixelated;
    -ms-interpolation-mode: nearest-neighbor;
    transform: scale(1.02);
  }

  :host::after {
    content: "";
    position: absolute;
    inset: 0;
    background:
      repeating-linear-gradient(0deg, rgba(0, 0, 0, 0.22) 0 2px, transparent 2px 6px),
      linear-gradient(120deg, rgba(0, 0, 0, 0.9), rgba(15, 10, 8, 0.76) 48%, rgba(0, 0, 0, 0.92)),
      radial-gradient(circle at 50% 36%, rgba(208, 68, 30, 0.18), transparent 38%);
    pointer-events: none;
  }

  .terminal {
    position: relative;
    z-index: 1;
    width: min(620px, calc(100vw - 32px));
    padding: clamp(26px, 5vw, 44px);
    border: 4px solid #f1d089;
    background:
      linear-gradient(180deg, rgba(38, 33, 32, 0.94), rgba(12, 12, 13, 0.96)),
      repeating-linear-gradient(90deg, rgba(255, 255, 255, 0.035) 0 2px, transparent 2px 10px);
    box-shadow:
      inset 0 0 0 4px #0b0b0c,
      inset 8px 8px 0 rgba(255, 255, 255, 0.04),
      inset -8px -8px 0 rgba(0, 0, 0, 0.5),
      0 0 0 6px #2b211b,
      0 12px 0 #070707,
      0 20px 0 rgba(0, 0, 0, 0.58);
  }

  .terminal::before {
    content: "";
    position: absolute;
    inset: 10px;
    pointer-events: none;
    background:
      linear-gradient(#f1d089, #f1d089) 20px 0 / 56px 3px no-repeat,
      linear-gradient(#f1d089, #f1d089) right 20px bottom 0 / 56px 3px no-repeat,
      linear-gradient(90deg, transparent 0 8px, #d44b23 8px 14px, transparent 14px 24px) right 34px top 24px / 96px 8px no-repeat;
  }

  .terminal::after {
    content: "";
    position: absolute;
    inset: 18px;
    pointer-events: none;
    background:
      linear-gradient(#f1d089, #f1d089) left top / 10px 10px no-repeat,
      linear-gradient(#f1d089, #f1d089) right top / 10px 10px no-repeat,
      linear-gradient(#f1d089, #f1d089) left bottom / 10px 10px no-repeat,
      linear-gradient(#f1d089, #f1d089) right bottom / 10px 10px no-repeat;
  }

  h2 {
    margin: 0 0 26px;
    color: #fff4d6;
    font-family: inherit;
    font-size: clamp(24px, 5vw, 42px);
    line-height: 1.18;
    letter-spacing: 0;
    text-transform: uppercase;
    text-shadow:
      -2px 0 0 #0c0c0d,
      2px 0 0 #0c0c0d,
      0 -2px 0 #0c0c0d,
      0 2px 0 #0c0c0d,
      2px 2px 0 #d44b23,
      4px 4px 0 #f0b330;
  }

  form {
    position: relative;
    display: grid;
    gap: 18px;
  }

  form::after {
    content: "";
    position: absolute;
    right: 4px;
    top: 92px;
    width: 34px;
    height: 28px;
    background:
      linear-gradient(#f0b330, #f0b330) 8px 0 / 18px 5px no-repeat,
      linear-gradient(#7f7a70, #7f7a70) 3px 5px / 28px 9px no-repeat,
      linear-gradient(#40362f, #40362f) 0 14px / 34px 10px no-repeat,
      linear-gradient(#d44b23, #d44b23) 6px 24px / 8px 4px no-repeat,
      linear-gradient(#d44b23, #d44b23) 20px 24px / 8px 4px no-repeat;
    opacity: 0.76;
    image-rendering: pixelated;
  }

  label {
    display: grid;
    gap: 9px;
    min-width: 0;
    color: #f0b330;
    font-family: inherit;
    font-size: 11px;
    line-height: 1.4;
    text-transform: uppercase;
  }

  .label-text {
    display: inline-flex;
    align-items: center;
    gap: 8px;
  }

  .label-text::before {
    content: "";
    width: 14px;
    height: 14px;
    background:
      linear-gradient(#f0b330, #f0b330) 4px 0 / 6px 3px no-repeat,
      linear-gradient(#d44b23, #d44b23) 2px 3px / 10px 5px no-repeat,
      linear-gradient(#8f1c12, #8f1c12) 0 8px / 14px 4px no-repeat,
      linear-gradient(#f8f4e6, #f8f4e6) 5px 12px / 4px 2px no-repeat;
    image-rendering: pixelated;
  }

  input {
    min-height: 54px;
    min-width: 0;
    border: 4px solid #f8f4e6;
    border-radius: 0;
    background: #080808;
    color: #f8f4e6;
    caret-color: #f0b330;
    font-family: inherit;
    font-size: 12px;
    line-height: 1;
    padding: 0 14px;
    box-shadow:
      inset 4px 4px 0 #000,
      inset -4px -4px 0 rgba(255, 255, 255, 0.08),
      0 0 0 2px #0c0c0d;
  }

  input[type="password"] {
    -webkit-text-security: square;
    letter-spacing: 0.18em;
  }

  input:focus {
    outline: 0;
    border-color: #f0b330;
    box-shadow:
      inset 4px 4px 0 #000,
      0 0 0 2px #0c0c0d,
      0 0 0 6px #d44b23;
  }

  .error {
    min-height: 16px;
    margin: -2px 0 0;
    color: #ff735d;
    font-family: inherit;
    font-size: 9px;
    line-height: 1.7;
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 14px;
    margin-top: 4px;
  }

  button {
    min-height: 54px;
    border-radius: 0;
    cursor: pointer;
    font-family: inherit;
    font-size: 11px;
    line-height: 1.2;
    text-transform: uppercase;
  }

  button:focus {
    outline: 0;
  }

  button:disabled {
    cursor: wait;
    filter: grayscale(0.65);
    opacity: 0.72;
  }

  .primary {
    border: 4px solid #f0b330;
    background: #c8382a;
    color: #fff8ea;
    padding: 0 22px;
    box-shadow:
      inset 4px 4px 0 #ff7658,
      inset -5px -5px 0 #7e140e,
      0 0 0 4px #0c0c0d,
      0 8px 0 #4a0905,
      0 12px 0 #000;
  }

  .primary:hover,
  .primary:focus-visible {
    background: #e14632;
    box-shadow:
      inset 4px 4px 0 #ff9278,
      inset -5px -5px 0 #8f1c12,
      0 0 0 4px #0c0c0d,
      0 8px 0 #4a0905,
      0 12px 0 #000,
      0 0 0 8px #f8f4e6;
  }

  .primary:active {
    transform: translateY(4px);
    box-shadow:
      inset 2px 2px 0 #7e140e,
      inset -2px -2px 0 #ff7658,
      0 0 0 4px #0c0c0d,
      0 3px 0 #4a0905,
      0 5px 0 #000;
  }

  .secondary {
    border: 4px solid #a9a39a;
    background: rgba(0, 0, 0, 0.68);
    color: #f8f4e6;
    padding: 0 18px;
    box-shadow:
      inset 3px 3px 0 rgba(255, 255, 255, 0.12),
      inset -4px -4px 0 #050505,
      0 0 0 3px #0c0c0d,
      0 6px 0 #050505;
  }

  .secondary:hover,
  .secondary:focus-visible {
    border-color: #f0b330;
    color: #f0b330;
  }

  .secondary:active {
    transform: translateY(4px);
    box-shadow:
      inset 2px 2px 0 #050505,
      0 0 0 3px #0c0c0d,
      0 2px 0 #050505;
  }

  .terminal-footer {
    margin: 24px 0 0;
    padding-top: 14px;
    border-top: 3px solid rgba(240, 179, 48, 0.42);
    color: rgba(248, 244, 230, 0.72);
    font-family: inherit;
    font-size: 8px;
    line-height: 1.75;
    text-transform: uppercase;
  }

  @media (max-width: 560px) {
    .terminal {
      padding: 24px 18px;
    }

    .actions {
      display: grid;
    }

    button {
      width: 100%;
    }
  }
`;

/**
 * Clase base para formularios de autenticacion arcade.
 * Centraliza layout, validacion HTML y emision de eventos para login/registro.
 */
// TEMARIO 1.3.1 ESTRUCTURA Y ELEMENTOS AUTONOMO:
// Como lo hace: la clase base extiende LitElement y sus subclases se registran como elementos.
class ArcadeAuthBase extends LitElement {
  // TEMARIO 1.2.2 SHADOW DOM:
  // Como lo hace: `static styles` encapsula el CSS de login/registro.
  static styles = authScreenStyles;

  // TEMARIO 1.3.6 PERSONALIZAR WEB COMPONENTS:
  // Como lo hace: el padre puede configurar error y estado de carga mediante propiedades.
  // Propiedades reactivas que el componente padre puede pasar como atributos/propiedades.
  static properties = {
    error: { type: String },
    isLoading: { type: Boolean, attribute: 'is-loading' }
  };

  constructor() {
    super();
    // Valores por defecto; las subclases definen textos y nombres de eventos.
    this.error = '';
    this.isLoading = false;
    this.title = '';
    this.submitLabel = '';
    this.switchLabel = '';
    this.submitEvent = '';
    this.switchMode = '';
    this.passwordAutocomplete = 'current-password';
  }

  render() {
    // TEMARIO 1.2.4 HTML TEMPLATES:
    // Como lo hace: Lit renderiza inputs, botones y mensajes con `html`.
    // Template local del formulario. @submit y @click son listeners declarativos de Lit.
    return html`
      <section class="terminal" aria-label=${this.title}>
        <h2>${this.title}</h2>
        <!-- TEMARIO 1.3.3 EVENTOS Y LISTENERS: @submit conecta el formulario con #submit. -->
        <form @submit=${this.#submit}>
          <label>
            <span class="label-text">Usuario</span>
            <input name="username" autocomplete="username" maxlength="32" required pattern="[a-zA-Z0-9_]{3,32}" />
          </label>
          <label>
            <span class="label-text">Contrasena</span>
            <input name="password" type="password" autocomplete=${this.passwordAutocomplete} minlength="8" maxlength="72" required />
          </label>
          ${this.error ? html`<p class="error">${this.error}</p>` : html`<p class="error" aria-hidden="true"></p>`}
          <div class="actions">
            <button class="primary" type="submit" ?disabled=${this.isLoading}>${this.submitLabel}</button>
            <button class="secondary" type="button" @click=${this.#switchView}>${this.switchLabel}</button>
          </div>
        </form>
        <p class="terminal-footer">Sistema de seguridad del Ultimo Bastion - Ingrese credenciales</p>
      </section>
    `;
  }

  #submit(event) {
    event.preventDefault();
    // FormData lee inputs nativos del Shadow DOM sin queries manuales.
    const data = new FormData(event.currentTarget);
    // TEMARIO 1.3.3 EVENTOS Y LISTENERS PRACT-EXP:
    // Como lo hace: emite login-attempt/register-attempt con usuario y password en detail.
    // El formulario no autentica por si mismo: emite un evento semantico al padre.
    this.dispatchEvent(new CustomEvent(this.submitEvent, {
      detail: {
        username: data.get('username'),
        password: data.get('password')
      },
      bubbles: true,
      composed: true
    }));
  }

  #switchView() {
    // Pide al padre alternar entre login y registro atravesando Shadow DOM.
    this.dispatchEvent(new CustomEvent('switch-view', {
      detail: { mode: this.switchMode },
      bubbles: true,
      composed: true
    }));
  }
}

export class ArcadeLoginScreen extends ArcadeAuthBase {
  constructor() {
    super();
    // Configuracion especifica de la pantalla de ingreso.
    this.title = 'Ingresar';
    this.submitLabel = 'Entrar';
    this.switchLabel = 'Crear usuario';
    this.submitEvent = 'login-attempt';
    this.switchMode = 'register';
    this.passwordAutocomplete = 'current-password';
  }
}

export class ArcadeRegisterScreen extends ArcadeAuthBase {
  constructor() {
    super();
    // Configuracion especifica de la pantalla de creacion de usuario.
    this.title = 'Crear usuario';
    this.submitLabel = 'Registrarse';
    this.switchLabel = 'Ya tengo usuario';
    this.submitEvent = 'register-attempt';
    this.switchMode = 'login';
    this.passwordAutocomplete = 'new-password';
  }
}

if (!customElements.get('arcade-login-screen')) {
  // TEMARIO 1.2.1 CUSTOM ELEMENTS:
  // Como lo hace: registra la etiqueta autonoma <arcade-login-screen>.
  // Registro de Custom Element para usar <arcade-login-screen>.
  customElements.define('arcade-login-screen', ArcadeLoginScreen);
}

if (!customElements.get('arcade-register-screen')) {
  // TEMARIO 1.2.1 CUSTOM ELEMENTS:
  // Como lo hace: registra la etiqueta autonoma <arcade-register-screen>.
  // Registro de Custom Element para usar <arcade-register-screen>.
  customElements.define('arcade-register-screen', ArcadeRegisterScreen);
}
