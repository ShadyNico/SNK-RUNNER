# Configuracion MariaDB con XAMPP

El juego ya no usa `localStorage` para usuarios, coins, habilidades ni ranking. La persistencia se hace por API Node y MariaDB.

## 1. Crear la base de datos

1. Abre XAMPP.
2. Inicia `Apache` y `MySQL`.
3. Entra a phpMyAdmin: `http://localhost/phpmyadmin`.
4. Abre la pestana SQL.
5. Ejecuta el contenido de `server/schema.sql`.

Ese script crea:

- `users`: usuarios, hash de contrasena y saldo de coins.
- `user_skills`: habilidades compradas por usuario.
- `user_runs`: puntos, dificultad, victoria y recompensa de cada carrera.

## 2. Configurar variables de entorno

Crea un archivo `.env` en la raiz del proyecto y ajusta:

```env
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=snk_runner

# Firma los JWT de sesion enviados en cookie httpOnly.
# Cambiar por un valor unico y privado si el proyecto se publica.
JWT_SECRET=snk_runner_xampp_local_jwt_secret_2026
JWT_EXPIRES_IN=2h
COOKIE_SECURE=false
```

En XAMPP, el usuario inicial suele ser `root` sin contrasena. Para entregar el proyecto esta bien en local, pero para produccion debes usar un usuario MariaDB con contrasena y permisos limitados.

## 3. Ejecutar frontend y API

Instala dependencias:

```bash
npm install
```

Ejecuta API y Vite juntos:

```bash
npm run dev:full
```

Tambien puedes ejecutarlos en terminales separadas:

```bash
npm run dev:api
npm run dev
```

El juego queda en:

```text
http://127.0.0.1:5173
```

La API queda en:

```text
http://127.0.0.1:3001
```

## 4. Seguridad aplicada

- Las contrasenas no se guardan en texto plano.
- La API usa `bcrypt` para guardar `password_hash`.
- La sesion usa JWT firmado y enviado en cookie `httpOnly`.
- El navegador no guarda coins, ranking ni habilidades.
- Las recompensas se validan en servidor y se evita duplicar una misma carrera con `run_id`.
- Las compras se hacen en transaccion SQL y se valida saldo antes de descontar coins.

## 5. Sobre JWT y encriptacion

JWT no encripta la base de datos. JWT firma una sesion para verificar que el usuario autenticado es valido.

Para seguridad de datos:

- Contrasenas: se protegen con hash `bcrypt`.
- Sesion: se protege con JWT firmado en cookie `httpOnly`.
- Base de datos: MariaDB/XAMPP puede configurarse con cifrado en reposo desde el servidor, pero eso se configura en MariaDB, no en JavaScript.

Si tu profesor exige cifrado de base de datos, documenta que debe activarse en MariaDB con InnoDB encryption/key management en la configuracion de XAMPP. Para este proyecto local, el codigo ya evita guardar secretos y recompensas manipulables en el navegador.
