# SNK Runner

Videojuego web 2D tipo runner inspirado en Attack on Titan. El jugador controla a Eren, evita obstaculos, administra gas ODM, escapa del titan y debe llegar a una meta para ganar.

El proyecto esta desarrollado con HTML5, CSS3, JavaScript ES6+, Vite, Lit usando Web Components, API Node/Express y MariaDB para persistencia.

## Documentacion academica

La validacion de los temas de Web Components se encuentra en:

- `docs/web-components-validacion.md`
- `docs/mariadb-xampp.md`

La documentacion indica donde estan implementados en el codigo los fundamentos, Custom Elements, Shadow DOM, ES Modules, HTML Templates, data binding, eventos, DOM local, personalizacion de componentes y conexion a MariaDB.

## Base de datos MariaDB con XAMPP

1. Inicia `Apache` y `MySQL` en XAMPP.
2. Abre `http://localhost/phpmyadmin`.
3. Ejecuta el script `server/schema.sql`.
4. Crea el archivo `.env` en la raiz del proyecto.
5. Ajusta `DB_USER`, `DB_PASSWORD`, `DB_NAME` y `JWT_SECRET`.

La guia detallada esta en `docs/mariadb-xampp.md`.

## Ejecucion local completa

Instala dependencias:

```bash
npm install
```

Ejecuta la API y el frontend:

```bash
npm run dev:full
```

Tambien puedes ejecutarlos por separado:

```bash
npm run dev:api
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
- Dash: `D`, `Z`, `X`, `ArrowRight` o boton tactil derecho.
- Pausa: `Escape`, `P` o boton de pausa.

## Flujo del juego

1. La intro muestra un video en loop.
2. El usuario debe pulsar `Iniciar juego`; la intro no avanza sola.
3. El usuario inicia sesion o crea una cuenta.
4. En el menu se selecciona dificultad.
5. El jugador inicia la carrera.
6. Se gana al llenar la barra de `Meta`.
7. Se pierde si se acaba el gas, si el titan alcanza al jugador o si se pierden todas las vidas.
8. La API guarda puntos, coins y recompensas en MariaDB.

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

Las habilidades se compran con coins y se activan automaticamente al iniciar la siguiente carrera. Al terminar la partida, las habilidades usadas se liberan y se pueden volver a comprar para otra carrera.

Habilidades disponibles:

- `Tanque extra`: aumenta el gas inicial.
- `Dash eficiente`: reduce el costo de gas del dash.
- `Arnes reforzado`: suma una vida maxima.
- `Ruta segura`: reduce ligeramente la meta.

La tienda muestra:

- costo de cada habilidad
- estado `Lista` si ya fue comprada para la proxima carrera
- mensaje `Faltan X` si no hay coins suficientes

## Persistencia en MariaDB

El juego usa MariaDB para guardar:

- usuarios
- hash de contrasenas
- ranking
- coins
- habilidades compradas para la proxima carrera
- carreras recompensadas

## Seguridad del sistema de recompensas

El sistema centraliza recompensas y compras en la API `server/index.js`:

- valida skills existentes
- evita comprar dos veces la misma habilidad dentro de la misma carrera
- limita coins maximas
- limita recompensa por carrera
- evita reclamar dos veces una misma carrera con `run_id`
- usa transacciones SQL para compras y recompensas
- guarda contrasenas con hash `bcrypt`
- usa JWT firmado en cookie `httpOnly` para sesion

JWT no encripta la base de datos; sirve para autenticar sesiones. La proteccion de contrasenas se hace con `bcrypt`. El cifrado en reposo de MariaDB debe configurarse en el servidor MariaDB/XAMPP si se requiere a nivel de base de datos.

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
    api-client.js        Cliente HTTP para la API
    ranking-service.js   Ranking desde MariaDB
    economy-service.js   Sesion, coins, recompensas y habilidades desde API
server/
  index.js       API Express
  db.js          Pool MariaDB
  auth.js        JWT y cookie httpOnly
  skills.js      Skills y calculo de recompensas
  schema.sql     Tablas MariaDB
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
