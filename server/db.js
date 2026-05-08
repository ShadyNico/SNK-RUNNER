import mysql from 'mysql2/promise';

function envValue(name, fallback) {
  const value = process.env[name];
  return value === undefined || value === '' ? fallback : value;
}

function readDbPort() {
  const port = Number(envValue('DB_PORT', 3306));
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('DB_PORT debe ser un numero valido entre 1 y 65535.');
  }
  return port;
}

export const dbConfig = Object.freeze({
  host: envValue('DB_HOST', '127.0.0.1'),
  port: readDbPort(),
  user: envValue('DB_USER', 'root'),
  password: envValue('DB_PASSWORD', ''),
  database: envValue('DB_NAME', 'snk_runner')
});

export const pool = mysql.createPool({
  ...dbConfig,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  namedPlaceholders: true
});

function databaseConnectionError(error) {
  const wrapped = new Error('No se pudo conectar con MariaDB. Verifica XAMPP, credenciales y el archivo .env.');
  wrapped.name = 'DatabaseConnectionError';
  wrapped.statusCode = 503;
  wrapped.code = error.code;
  wrapped.cause = error;
  return wrapped;
}

export async function checkDatabaseConnection() {
  const startedAt = Date.now();
  let connection;
  try {
    connection = await pool.getConnection();
    const [[server]] = await connection.query(`
      SELECT
        DATABASE() AS databaseName,
        VERSION() AS version,
        CURRENT_TIMESTAMP() AS checkedAt
    `);
    return {
      ok: true,
      host: dbConfig.host,
      port: dbConfig.port,
      database: server.databaseName || dbConfig.database,
      version: server.version,
      latencyMs: Date.now() - startedAt,
      checkedAt: server.checkedAt
    };
  } catch (error) {
    throw databaseConnectionError(error);
  } finally {
    if (connection) connection.release();
  }
}

export async function verifyDatabaseConnection() {
  const status = await checkDatabaseConnection();
  console.log(`[db] MariaDB conectada: ${status.host}:${status.port}/${status.database} (${status.latencyMs}ms)`);
  return status;
}

export async function getUserState(userId) {
  const [[user]] = await pool.execute(
    'SELECT id, username, coins, created_at AS createdAt FROM users WHERE id = ?',
    [userId]
  );
  if (!user) return null;
  const [skills] = await pool.execute(
    'SELECT skill_id AS id FROM user_skills WHERE user_id = ? ORDER BY purchased_at ASC',
    [userId]
  );
  return {
    user: {
      id: user.id,
      username: user.username,
      createdAt: user.createdAt
    },
    economy: {
      coins: Number(user.coins) || 0,
      owned: skills.map((item) => item.id)
    }
  };
}
