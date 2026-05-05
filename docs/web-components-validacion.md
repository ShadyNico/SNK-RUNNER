# Validacion de Web Components en SNK Runner

Este documento valida donde se aplican los temas solicitados dentro del codigo del proyecto. El juego usa Lit, que construye Web Components sobre los estandares del navegador: Custom Elements, Shadow DOM, ES Modules y HTML Templates.

## 1.1 Fundamentos de Web Components

### 1.1.1 Sintaxis y semantica autonoma

Ubicacion principal:

- `src/components/ui/snk-app.js`
- `src/components/game/snk-stage.js`
- `src/components/game/snk-player.js`
- `src/components/hud/snk-hud.js`
- `src/components/ui/snk-shop.js`

Validacion:

- Cada componente se declara como una clase JavaScript que extiende `LitElement`.
- Son elementos autonomos porque se registran con nombres propios como `snk-app`, `snk-stage`, `snk-player`, `snk-hud` y `snk-shop`.
- No extienden elementos HTML nativos como `button` o `section`; cada uno funciona como una etiqueta personalizada independiente.

Ejemplo en codigo:

```js
export class SnkApp extends LitElement { ... }
customElements.define('snk-app', SnkApp);
```

### 1.1.2 Funcionalidad

Ubicacion principal:

- `src/components/ui/snk-app.js`: controla pantallas, intro, menu, pausa, resultados y tienda.
- `src/components/game/snk-stage.js`: renderiza el escenario y parallax.
- `src/components/game/snk-player.js`: muestra animacion del jugador, salto y dash.
- `src/components/game/snk-titan.js`: muestra el titan.
- `src/components/hud/snk-hud.js`: muestra gas, vida, meta, score y alertas.
- `src/components/ui/snk-shop.js`: permite comprar habilidades.

Validacion:

- Cada Web Component encapsula una responsabilidad visual o funcional del juego.
- La logica central del juego vive en `src/services/game-engine.js`, mientras los componentes se actualizan mediante eventos.

### 1.1.3 HTML Elements PRACT-EXP

Ubicacion principal:

- `src/components/ui/snk-app.js`, metodo `#renderGame()`.

Validacion:

- La aplicacion usa etiquetas personalizadas en HTML declarativo:

```html
<snk-stage>
  <snk-titan></snk-titan>
  <snk-player></snk-player>
  <snk-obstacles></snk-obstacles>
  <snk-hud></snk-hud>
</snk-stage>
```

- Esto demuestra practica experimental con HTML Elements personalizados.

## 1.2 Especificaciones de Web Components

### 1.2.1 Custom Elements

Ubicacion principal:

- Final de cada archivo de componente, por ejemplo `src/components/ui/snk-app.js`.

Validacion:

- Se usa `customElements.define()` para registrar etiquetas propias.
- Se usa `customElements.get()` antes de registrar para evitar errores si el modulo se carga mas de una vez.

Ejemplo:

```js
if (!customElements.get('snk-app')) {
  customElements.define('snk-app', SnkApp);
}
```

### 1.2.2 Shadow DOM

Ubicacion principal:

- Todos los componentes que extienden `LitElement`, por ejemplo `src/components/hud/snk-hud.js`.

Validacion:

- LitElement crea un Shadow Root por defecto.
- Los estilos definidos con `static styles` quedan encapsulados dentro del DOM local del componente.
- El acceso a elementos internos se hace con `this.renderRoot`, por ejemplo en `src/components/ui/snk-app.js` para controlar el audio `#bgm`.

### 1.2.3 ES Modules

Ubicacion principal:

- `src/main.js`
- Todos los archivos `src/components/**/*.js`
- Todos los archivos `src/services/**/*.js`

Validacion:

- El proyecto usa `import` y `export` nativos.
- `src/main.js` importa los componentes para registrarlos antes de usar `<snk-app>` en `index.html`.
- Los servicios exportan objetos reutilizables como `engine`, `economyService` e `inputHandler`.

### 1.2.4 HTML Templates

Ubicacion principal:

- Metodos `render()` de los componentes Lit.

Validacion:

- Se usa la funcion `html` de Lit para crear plantillas declarativas.
- Las plantillas combinan HTML, propiedades reactivas y listeners.

Ejemplo:

```js
return html`<button @click=${this.#start}>Iniciar</button>`;
```

## 1.3 Uso de librerias para Web Components

### 1.3.1 Estructura y elementos autonomos

Ubicacion principal:

- `src/components/game/`
- `src/components/hud/`
- `src/components/ui/`

Validacion:

- Lit se usa para separar componentes por carpeta y responsabilidad.
- Los estilos se separan en archivos `.styles.js` usando `css` de Lit.
- Cada componente puede renderizarse como etiqueta autonoma.

### 1.3.2 Data binding

Ubicacion principal:

- `src/components/hud/snk-hud.js`
- `src/components/ui/snk-shop.js`
- `src/components/ui/snk-app.js`

Validacion:

- `static properties` define propiedades reactivas.
- Lit actualiza el DOM cuando cambian valores como `gas`, `lives`, `progress`, `economy` o `screen`.
- Se usa binding de propiedades con punto, por ejemplo `.state=${this.economy}` en `<snk-shop>`.
- Se usa binding booleano con `?disabled=${...}` en los botones de compra.

### 1.3.3 Eventos y listeners PRACT-EXP

Ubicacion principal:

- `src/components/ui/snk-app.js`
- `src/components/hud/snk-hud.js`
- `src/components/game/snk-stage.js`
- `src/components/ui/snk-shop.js`

Validacion:

- Los componentes escuchan eventos con `addEventListener()` en `connectedCallback()`.
- Limpian listeners en `disconnectedCallback()` para evitar fugas de memoria.
- Los templates usan listeners declarativos como `@click`, `@mouseenter` y `@focus`.
- `snk-shop` emite el evento personalizado `snk:economy-change` con `bubbles: true` y `composed: true`.

### 1.3.4 Componentes basados en DOM-local

Ubicacion principal:

- `src/components/ui/snk-app.js`
- `src/components/game/snk-stage.js`
- `src/components/hud/snk-hud.js`

Validacion:

- Cada componente renderiza su propio DOM local dentro del Shadow DOM de Lit.
- `snk-stage` usa `<slot></slot>` para recibir componentes hijos sin romper su encapsulamiento.
- `snk-app` consulta su DOM local con `this.renderRoot.querySelector('#bgm')`.

### 1.3.5 Comportamientos Web Components

Ubicacion principal:

- `connectedCallback()` y `disconnectedCallback()` en componentes de juego y UI.

Validacion:

- Los componentes se inicializan al conectarse al DOM.
- Se suscriben a eventos del motor o de entrada cuando estan activos.
- Se limpian al desconectarse.
- Esto demuestra ciclo de vida propio de Web Components.

### 1.3.6 Personalizar Web Components

Ubicacion principal:

- `src/components/hud/snk-hud.styles.js`
- `src/components/ui/snk-app.styles.js`
- `src/components/ui/snk-shop.styles.js`
- `src/components/game/*.styles.js`

Validacion:

- La personalizacion visual se hace con CSS encapsulado por componente.
- Se usan variables CSS como `--snk-ui-font`, `--snk-pixel-font`, `--hud-accent`, `--hud-glow` y `--hud-label`.
- El HUD de meta combina estilos reutilizables mediante clases como `hud-card`, `hud-card--gas`, `hud-card--life` y `hud-card--mission`.

## Resumen de archivos clave

| Tema | Archivo principal |
| --- | --- |
| Componente raiz | `src/components/ui/snk-app.js` |
| Custom Elements | Todos los `snk-*.js` en `src/components/` |
| Shadow DOM | Componentes que extienden `LitElement` |
| ES Modules | `src/main.js`, `src/components/**/*.js`, `src/services/**/*.js` |
| HTML Templates | Metodos `render()` |
| Data binding | `static properties`, `.state=${...}`, `?disabled=${...}` |
| Eventos | `@click`, `addEventListener`, `dispatchEvent` |
| DOM local | `this.renderRoot`, `slot`, `static styles` |
| Personalizacion | Archivos `*.styles.js` |
