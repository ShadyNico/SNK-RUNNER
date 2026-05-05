# SNK Runner

Videojuego web 2D tipo runner inspirado en Attack on Titan. El jugador controla a Eren, evita obstaculos, administra gas ODM, escapa del titan y debe llegar a una meta para ganar.

El proyecto esta desarrollado con HTML5, CSS3, JavaScript ES6+, Vite y Lit usando Web Components.

## Documentacion academica

La validacion de los temas de Web Components se encuentra en:

- `docs/web-components-validacion.md`

Ese documento indica donde estan implementados en el codigo los fundamentos, Custom Elements, Shadow DOM, ES Modules, HTML Templates, data binding, eventos, DOM local y personalizacion de componentes.

## Ejecucion local

Instala dependencias:

```bash
npm install
```

Ejecuta el servidor de desarrollo:

```bash
npm run dev
```

Abre el juego en:

```text
http://127.0.0.1:5173
```

Para detener el servidor:

```text
Ctrl + C
```

## Build de produccion

```bash
npm run build
```

## Controles

- Saltar: `Espacio`, `ArrowUp`, `W` o boton tactil izquierdo.
- Dash: `Z`, `X`, `ArrowRight` o boton tactil derecho.
- Pausa: `Escape`, `P` o boton de pausa.

## Flujo del juego

1. La intro muestra un video en loop.
2. El usuario debe pulsar `Iniciar juego`; la intro no avanza sola.
3. En el menu se selecciona dificultad.
4. El jugador inicia la carrera.
5. Se gana al llenar la barra de `Meta`.
6. Se pierde si se acaba el gas, si el titan alcanza al jugador o si se pierden todas las vidas.

## Dificultades

El juego incluye tres niveles moderados:

- `Cadete`: menor velocidad, menos obstaculos, gas mas durable y meta mas corta.
- `Soldado`: dificultad normal.
- `Veterano`: mayor velocidad, mas obstaculos, consumo de gas mayor y meta mas larga.

## HUD

El HUD muestra informacion clave durante la partida:

- `Gas ODM`: recurso que baja con el tiempo y con el dash.
- `Vida`: cantidad de golpes restantes.
- `Meta`: progreso necesario para ganar.
- `Score`: puntaje actual.
- `Titan cerca`: alerta cuando el titan esta demasiado proximo.
- `Habilidades`: cantidad de habilidades activas.

## Sistema de coins

Al terminar cada carrera se entregan coins segun:

- puntaje obtenido
- si se gano la carrera
- dificultad elegida

La recompensa tiene limite por dificultad para evitar ganancias exageradas:

- Cadete: limite menor
- Soldado: limite medio
- Veterano: limite mayor

El saldo aparece como `Tus coins` en el menu y como `Total coins` en la pantalla de resultado.

## Tienda de habilidades

Las habilidades se compran con coins y se activan automaticamente al iniciar la siguiente carrera.

Habilidades disponibles:

- `Tanque extra`: aumenta el gas inicial.
- `Dash eficiente`: reduce el costo de gas del dash.
- `Arnes reforzado`: suma una vida maxima.
- `Ruta segura`: reduce ligeramente la meta.

La tienda muestra:

- costo de cada habilidad
- estado `Activo` si ya fue comprada
- mensaje `Faltan X` si no hay coins suficientes

## Persistencia local

El juego usa `localStorage` para guardar:

- ranking local
- coins
- habilidades compradas
- carreras ya recompensadas

## Seguridad del sistema de recompensas

El sistema centraliza recompensas y compras en `economy-service.js`:

- valida skills existentes
- evita comprar dos veces la misma habilidad
- limita coins maximas
- limita recompensa por carrera
- evita reclamar dos veces una misma carrera dentro del flujo normal

Importante: al ser un juego 100% frontend, `localStorage` no ofrece seguridad absoluta contra manipulacion local. Para una seguridad real de coins, compras y recompensas, estas operaciones deben validarse en un backend o servicio como Firebase/Firestore con reglas de seguridad.

## Arquitectura

```text
src/
  components/
    game/      Componentes del escenario, jugador, titan y obstaculos
    hud/       HUD de gas, vida, meta, score y alertas
    ui/        App principal, ranking y tienda
  services/
    game-engine.js       Motor puro del juego
    game-constants.js    Constantes, eventos y dificultades
    input-handler.js     Teclado y touch
    ranking-service.js   Ranking local
    economy-service.js   Coins, recompensas y habilidades
```

## Assets

Los recursos se encuentran en:

```text
public/assets/
  audio/
  backgrounds/
  sprites/
  video/
```

Los personajes usan frames individuales para evitar recortes visuales durante la animacion.
